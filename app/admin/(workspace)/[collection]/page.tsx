import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { collections, isCollectionKey } from "@/lib/admin/collections"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { EmptyState, StatusPill, WorkspaceHeader, buttonClass, shortDate } from "@/components/admin/ui"
import { MagnifyingGlass, Plus } from "@/components/admin/icons"

type Props = { params: Promise<{ collection: string }>; searchParams: Promise<{ q?: string; status?: string; deleted?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collection } = await params
  return { title: isCollectionKey(collection) ? collections[collection].label : "Not found" }
}

type Row = { id: string; title: string; slug: string; status: string; updated_at: string; [key: string]: unknown }

/** A content type as a quiet list of pages: title, status, date, last edit. */
export default async function CollectionPage({ params, searchParams }: Props) {
  const { collection } = await params
  if (!isCollectionKey(collection)) notFound()
  await requireStaff()
  const c = collections[collection]
  const { q = "", status = "", deleted } = await searchParams

  const supabase = await staffClient()
  let query = supabase
    .from(c.table)
    .select(`id, title, slug, status, updated_at, ${c.dateColumn}`)
    .order(c.order.column, { ascending: c.order.ascending, nullsFirst: false })
    .order("updated_at", { ascending: false })
  const term = q.normalize("NFKC").replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60)
  if (term) query = query.ilike("title", `%${term}%`)
  if (status === "draft" || status === "published") query = query.eq("status", status)
  const { data, error } = await query
  const rows = (data ?? []) as unknown as Row[]

  const filters = [
    { value: "", label: "All" },
    { value: "published", label: "Published" },
    { value: "draft", label: "Drafts" },
  ]

  return (
    <>
      <WorkspaceHeader
        title={c.label}
        description={c.description}
        actions={
          <Link href={`/admin/${c.key}/new`} className={buttonClass("primary")}>
            <Plus className="h-4 w-4" aria-hidden /> New {c.singular}
          </Link>
        }
      />

      <div className="mb-3 flex flex-wrap items-center gap-3 border-b border-ws-line pb-3">
        <nav aria-label="Filter by status" className="flex gap-1">
          {filters.map((f) => {
            const href = `/admin/${c.key}?${new URLSearchParams({ ...(q ? { q } : {}), ...(f.value ? { status: f.value } : {}) })}`
            const current = status === f.value
            return (
              <Link
                key={f.value}
                href={href}
                aria-current={current ? "page" : undefined}
                className={buttonClass("quiet", current ? "bg-ws-hover font-semibold" : "text-ws-muted")}
              >
                {f.label}
              </Link>
            )
          })}
        </nav>
        <form role="search" className="ml-auto flex items-center gap-2" action={`/admin/${c.key}`}>
          {status && <input type="hidden" name="status" value={status} />}
          <label className="relative block">
            <span className="sr-only">Search {c.label.toLowerCase()} by title</span>
            <MagnifyingGlass className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ws-muted" aria-hidden />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search titles"
              className="h-9 w-56 rounded-md bg-ws-side pl-8 pr-3 text-sm placeholder:text-ws-muted hover:bg-ws-hover focus:bg-ws-page focus:shadow-[inset_0_0_0_1px_var(--color-ws-line)]"
            />
          </label>
        </form>
      </div>

      {deleted && (
        <p role="status" className="mb-4 rounded-md bg-ws-live px-3.5 py-2.5 text-sm text-ws-live-ink">
          Deleted. It&rsquo;s gone from the website too.
        </p>
      )}
      {error && (
        <p role="alert" className="mb-4 text-sm text-ws-danger">
          Could not load the list: {error.message}
        </p>
      )}

      {rows.length === 0 ? (
        q || status ? (
          <EmptyState title="Nothing matches" body="Try another word, or show all statuses." />
        ) : (
          <EmptyState
            title={`No ${c.label.toLowerCase()} yet`}
            body={`Start with a draft. Nothing appears on the website until you publish it.`}
            action={{ href: `/admin/${c.key}/new`, label: `New ${c.singular}` }}
          />
        )
      ) : (
        <ul className="divide-y divide-ws-line">
          {rows.map((r) => (
            <li key={r.id}>
              <Link
                href={`/admin/${c.key}/${r.id}`}
                className="group -mx-2.5 flex min-h-14 items-center gap-4 rounded-md px-2.5 py-2.5 hover:bg-ws-hover"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium group-hover:underline group-hover:underline-offset-4">
                    {r.title || "Untitled"}
                  </span>
                  <span className="mt-0.5 block truncate text-[13px] text-ws-muted">
                    {r[c.dateColumn] ? shortDate(String(r[c.dateColumn])) : "No date"} · edited {editedLabel(r.updated_at)}
                  </span>
                </span>
                <StatusPill status={r.status === "published" ? "published" : "draft"} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-[13px] text-ws-muted" role="status">
        {rows.length} {rows.length === 1 ? c.singular : c.label === "News" ? "stories" : `${c.singular}s`}
      </p>
    </>
  )
}

function editedLabel(at: string) {
  const label = shortDate(at, { relative: true })
  return label === "Today" || label === "Yesterday" ? label.toLowerCase() : label
}
