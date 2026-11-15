import type { Metadata } from "next"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { messageStatuses, subjectLabel } from "@/lib/admin/applications"
import { EmptyState, WorkspaceHeader, shortDate } from "@/components/admin/ui"
import { ApplicationStatusPill } from "@/components/admin/application-status"
import { Banner, ListToolbar } from "@/components/admin/list-toolbar"
import { Pagination, listHref, pageNumber, pageRange } from "@/components/admin/pagination"
import { DataTable, ViewToggle, parseSort, type View } from "@/components/admin/data-table"

export const metadata: Metadata = { title: "Messages" }

type Row = { id: string; name: string; organisation: string | null; subject: string; message: string; status: string; created_at: string }

/** Messages from the website's contact form, newest first. */
export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; deleted?: string; page?: string; view?: string; sort?: string; dir?: string }> }) {
  await requireStaff()
  const { status = "new", q = "", deleted, page, view: viewParam, sort: sortParam, dir } = await searchParams
  const p = pageNumber(page)
  const view: View = viewParam === "table" ? "table" : "list"
  const sortColumns: Record<string, string> = { name: "name", organisation: "organisation", subject: "subject", status: "status", received: "created_at" }
  const sort = parseSort(sortParam, dir, Object.keys(sortColumns), { key: "received", asc: false })
  const keep = { view: view === "table" ? "table" : undefined, ...(sortParam ? { sort: sort.key, dir: sort.asc ? "asc" : "desc" } : {}) }
  const here = (extra: Record<string, string | undefined>, n = 1) => listHref("/admin/messages", { status, q, ...keep, ...extra }, n)
  const supabase = await staffClient()
  const term = q.normalize("NFKC").replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60)

  let query = supabase
    .from("contact_messages")
    .select("id, name, organisation, subject, message, status, created_at", { count: "exact" })
    .order(sortColumns[sort.key], { ascending: sort.asc, nullsFirst: false })
    .order("created_at", { ascending: false })
    .range(...pageRange(p))
  if (status !== "all") query = query.eq("status", status)
  if (term) query = query.or(`name.ilike.%${term}%,organisation.ilike.%${term}%,reference.ilike.%${term}%`)
  const [{ data, count, error }, { data: all }] = await Promise.all([query, supabase.from("contact_messages").select("status")])
  const rows = (data ?? []) as Row[]
  const counts = new Map<string, number>()
  for (const r of all ?? []) counts.set(r.status, (counts.get(r.status) ?? 0) + 1)
  const tabs = [...messageStatuses, { value: "all", label: "All" }] as const

  return (
    <>
      <WorkspaceHeader
        title="Messages"
        description="Messages from the website's contact page. Reply by email or phone, then mark them Replied. Contact details are personal data: use them only to answer."
      />

      <ListToolbar
        basePath="/admin/messages"
        param="status"
        current={status}
        filters={tabs.map((t) => ({ value: t.value, label: t.label, count: t.value === "all" ? (all?.length ?? 0) : (counts.get(t.value) ?? 0) }))}
        q={q}
        filterLabel="Filter by status"
        searchLabel="Search messages"
        placeholder="Name, organisation or reference"
        keep={keep}
        aside={<ViewToggle view={view} href={(v) => here({ view: v === "table" ? "table" : undefined })} />}
      />

      {deleted && <Banner>Message deleted.</Banner>}
      {error && <Banner kind="error">Could not load messages: {error.message}</Banner>}

      {rows.length === 0 ? (
        <EmptyState
          title={q ? "Nothing matches" : status === "new" ? "No new messages" : "Nothing here"}
          body={q ? "Try another name or reference." : "When someone writes to CEAZ through the website's contact page, their message appears here."}
        />
      ) : view === "table" ? (
        <DataTable
          caption="Contact messages"
          sort={sort}
          sortHref={(key, asc) => here({ sort: key, dir: asc ? "asc" : "desc" })}
          columns={[
            { key: "name", label: "Name", sortable: true },
            { key: "organisation", label: "Organisation", sortable: true },
            { key: "subject", label: "Subject", sortable: true },
            { key: "status", label: "Status", sortable: true, className: "w-32" },
            { key: "received", label: "Received", sortable: true, className: "w-32" },
          ]}
          rows={rows.map((r) => ({
            id: r.id,
            href: `/admin/messages/${r.id}`,
            cells: {
              name: r.name,
              organisation: <span className="text-sm text-ws-muted">{r.organisation || "—"}</span>,
              subject: <span className="text-sm">{subjectLabel(r.subject)}</span>,
              status: <ApplicationStatusPill status={r.status} />,
              received: <span className="text-sm text-ws-muted">{shortDate(r.created_at, { relative: true })}</span>,
            },
          }))}
        />
      ) : (
        <ul className="divide-y divide-ws-line">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/messages/${r.id}`} className="group -mx-2.5 flex min-h-16 items-start gap-4 rounded-md px-2.5 py-3 hover:bg-ws-hover">
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className="truncate text-[15px] font-medium group-hover:underline group-hover:underline-offset-4">{r.name}</span>
                    {r.organisation && <span className="truncate text-[13px] text-ws-muted">{r.organisation}</span>}
                  </span>
                  <span className="mt-0.5 block truncate text-[14px] text-ws-ink/80">
                    <span className="font-medium">{subjectLabel(r.subject)}</span> · {r.message}
                  </span>
                  <span className="mt-0.5 block text-[13px] text-ws-muted">{shortDate(r.created_at, { relative: true })}</span>
                </span>
                <ApplicationStatusPill status={r.status} className="mt-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination
        page={p}
        total={count ?? 0}
        href={(n) => here({}, n)}
        label="Message pages"
        noun={["message", "messages"]}
      />
    </>
  )
}
