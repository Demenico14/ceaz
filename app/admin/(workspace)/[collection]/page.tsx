import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { collections, isCollectionKey } from "@/lib/admin/collections"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { EmptyState, StatusPill, WorkspaceHeader, buttonClass, shortDate } from "@/components/admin/ui"
import { Plus } from "@/components/admin/icons"
import { Banner, ListToolbar } from "@/components/admin/list-toolbar"
import { Pagination, listHref, pageNumber, pageRange } from "@/components/admin/pagination"

type Props = { params: Promise<{ collection: string }>; searchParams: Promise<{ q?: string; status?: string; deleted?: string; page?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collection } = await params
  return { title: isCollectionKey(collection) ? collections[collection].label : "Not found" }
}

type Row = { id: string; title: string; slug: string; status: string; updated_at: string; review_requested_at: string | null; [key: string]: unknown }

/** A content type as a quiet list of pages: title, status, date, last edit. */
export default async function CollectionPage({ params, searchParams }: Props) {
  const { collection } = await params
  if (!isCollectionKey(collection)) notFound()
  await requireStaff()
  const c = collections[collection]
  const { q = "", status = "", deleted, page } = await searchParams
  const p = pageNumber(page)

  const supabase = await staffClient()
  let query = supabase
    .from(c.table)
    .select(`id, title, slug, status, updated_at, review_requested_at, ${c.dateColumn}`, { count: "exact" })
    .order(c.order.column, { ascending: c.order.ascending, nullsFirst: false })
    .order("updated_at", { ascending: false })
  const term = q.normalize("NFKC").replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60)
  if (term) query = query.ilike("title", `%${term}%`)
  if (status === "draft" || status === "published") query = query.eq("status", status)
  if (status === "review") query = query.eq("status", "draft").not("review_requested_at", "is", null)
  const { data, count, error } = await query.range(...pageRange(p))
  const total = count ?? 0
  const noun: [string, string] = [c.singular, c.label === "News" ? "stories" : `${c.singular}s`]
  const rows = (data ?? []) as unknown as Row[]

  const filters = [
    { value: "", label: "All" },
    { value: "published", label: "Published" },
    { value: "review", label: "Ready to publish" },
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

      <ListToolbar
        basePath={`/admin/${c.key}`}
        param="status"
        current={status}
        filters={filters}
        q={q}
        filterLabel="Filter by status"
        searchLabel={`Search ${c.label.toLowerCase()} by title`}
        placeholder="Search titles"
      />

      {deleted && <Banner>Deleted. It&rsquo;s gone from the website too.</Banner>}
      {error && <Banner kind="error">Could not load the list: {error.message}</Banner>}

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
                <StatusPill status={r.status === "published" ? "published" : r.review_requested_at ? "review" : "draft"} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {total > rows.length || p > 1 ? (
        <Pagination page={p} total={total} href={(n) => listHref(`/admin/${c.key}`, { status, q }, n)} label={`${c.label} pages`} noun={noun} />
      ) : (
        <p className="mt-4 text-[13px] text-ws-muted" role="status">
          {total} {total === 1 ? noun[0] : noun[1]}
        </p>
      )}
    </>
  )
}

function editedLabel(at: string) {
  const label = shortDate(at, { relative: true })
  return label === "Today" || label === "Yesterday" ? label.toLowerCase() : label
}
