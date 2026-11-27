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
import { DataTable, ViewToggle, parseSort, type View } from "@/components/admin/data-table"

type Props = { params: Promise<{ collection: string }>; searchParams: Promise<{ q?: string; status?: string; deleted?: string; page?: string; view?: string; sort?: string; dir?: string }> }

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
  const { q = "", status = "", deleted, page, view: viewParam, sort: sortParam, dir } = await searchParams
  const p = pageNumber(page)
  const view: View = viewParam === "table" ? "table" : "list"
  // Sortable columns and the database column each one sorts by.
  const sortColumns: Record<string, string> = { title: "title", status: "status", date: c.dateColumn, edited: "updated_at" }
  const sort = parseSort(sortParam, dir, Object.keys(sortColumns), { key: "date", asc: c.order.ascending })
  const sorted = sortParam ? { sort: sort.key, dir: sort.asc ? "asc" : "desc" } : {}
  const keep = { view: view === "table" ? "table" : undefined, ...sorted }
  const here = (extra: Record<string, string | undefined>, n = 1) => listHref(`/admin/${c.key}`, { status, q, ...keep, ...extra }, n)

  const supabase = await staffClient()
  let query = supabase
    .from(c.table)
    .select(`id, title, slug, status, updated_at, review_requested_at, ${c.dateColumn}`, { count: "exact" })
    .order(sortColumns[sort.key], { ascending: sort.asc, nullsFirst: false })
    .order("updated_at", { ascending: false })
  const term = q.normalize("NFKC").replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60)
  if (term) {
    query =
      c.key === "documents"
        ? query.or(`title.ilike.%${term}%,si_number.ilike.%${term}%,summary.ilike.%${term}%,effective_date.ilike.%${term}%`)
        : query.ilike("title", `%${term}%`)
  }
  if (status === "draft" || status === "published") query = query.eq("status", status)
  if (status === "review") query = query.eq("status", "draft").not("review_requested_at", "is", null)
  const { data, count, error } = await query.range(...pageRange(p))
  const total = count ?? 0
  const noun: [string, string] = [c.singular, c.label === "News" ? "stories" : `${c.singular}s`]
  const rows = (data ?? []) as unknown as Row[]

  // Events: how many are coming and waiting, shown on each row.
  const regLabel = new Map<string, string>()
  if (c.key === "events" && rows.length) {
    const ids = rows.map((r) => r.id)
    const [{ data: evs }, { data: regs }] = await Promise.all([
      supabase.from("events").select("*").in("id", ids),
      supabase.from("event_registrations").select("event_id, attendees, status").in("event_id", ids),
    ])
    for (const e of (evs ?? []) as { id: string; registration_mode?: string; capacity?: number | null }[]) {
      if (e.registration_mode === "none") {
        regLabel.set(e.id, "No registration needed")
        continue
      }
      if (e.registration_mode === "link") {
        regLabel.set(e.id, "Registers on a partner's page")
        continue
      }
      const mine = (regs ?? []).filter((r) => r.event_id === e.id)
      const sum = (st: string[]) => mine.filter((r) => st.includes(r.status)).reduce((n, r) => n + r.attendees, 0)
      const coming = sum(["registered", "attended"])
      const waiting = sum(["waitlisted"])
      const full = e.capacity && coming >= e.capacity
      regLabel.set(e.id, `${coming} coming${e.capacity ? ` of ${e.capacity}` : ""}${full ? " · Full" : ""}${waiting ? ` · ${waiting} waiting` : ""}`)
    }
  }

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
        searchLabel={c.key === "documents" ? "Search the CBA library" : `Search ${c.label.toLowerCase()} by title`}
        placeholder={c.key === "documents" ? "Title, S.I. number or summary" : "Search titles"}
        keep={keep}
        aside={<ViewToggle view={view} href={(v) => here({ view: v === "table" ? "table" : undefined })} />}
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
      ) : view === "table" ? (
        <DataTable
          caption={c.label}
          sort={sort}
          sortHref={(key, asc) => here({ sort: key, dir: asc ? "asc" : "desc" })}
          columns={[
            { key: "title", label: "Title", sortable: true },
            { key: "status", label: "Status", sortable: true, className: "w-40" },
            { key: "date", label: c.key === "documents" ? "Date" : c.key === "events" ? "Event date" : "Date", sortable: true, className: "w-36" },
            ...(c.key === "events" ? [{ key: "registrations", label: "Registrations", className: "w-52" }] : []),
            { key: "edited", label: "Last edited", sortable: true, className: "w-36" },
          ]}
          rows={rows.map((r) => ({
            id: r.id,
            href: `/admin/${c.key}/${r.id}`,
            cells: {
              title: r.title || "Untitled",
              status: <StatusPill status={r.status === "published" ? "published" : r.review_requested_at ? "review" : "draft"} />,
              date: <span className="text-sm text-ws-muted">{r[c.dateColumn] ? shortDate(String(r[c.dateColumn])) : "No date"}</span>,
              edited: <span className="text-sm text-ws-muted">{shortDate(r.updated_at, { relative: true })}</span>,
              ...(c.key === "events"
                ? {
                    registrations: (
                      <Link href={`/admin/events/${r.id}?tab=registrations`} className="relative z-10 text-sm text-ws-muted underline-offset-4 hover:text-ws-ink hover:underline">
                        {regLabel.get(r.id) ?? ""}
                      </Link>
                    ),
                  }
                : {}),
            },
          }))}
        />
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
                    {r[c.dateColumn] ? shortDate(String(r[c.dateColumn])) : "No date"}
                    {regLabel.has(r.id) && ` · ${regLabel.get(r.id)}`} · edited {editedLabel(r.updated_at)}
                  </span>
                </span>
                <StatusPill status={r.status === "published" ? "published" : r.review_requested_at ? "review" : "draft"} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {total > rows.length || p > 1 ? (
        <Pagination page={p} total={total} href={(n) => here({}, n)} label={`${c.label} pages`} noun={noun} />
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
