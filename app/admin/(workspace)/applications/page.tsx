import type { Metadata } from "next"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { applicationStatuses, sectorLabel, type ApplicationStatus } from "@/lib/admin/applications"
import { EmptyState, WorkspaceHeader, shortDate } from "@/components/admin/ui"
import { ApplicationStatusPill } from "@/components/admin/application-status"
import { Banner, ListToolbar } from "@/components/admin/list-toolbar"
import { Pagination, listHref, pageNumber, pageRange } from "@/components/admin/pagination"

export const metadata: Metadata = { title: "Membership applications" }

type Row = {
  id: string
  reference: string
  organisation_name: string
  contact_name: string
  sector: string
  city: string
  status: ApplicationStatus
  created_at: string
}

/** Applications from the website's membership form, newest first. */
export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; deleted?: string; page?: string }> }) {
  await requireStaff()
  const { status = "new", q = "", deleted, page } = await searchParams
  const p = pageNumber(page)
  const supabase = await staffClient()

  const [{ data, count, error }, { data: all }] = await Promise.all([
    (() => {
      let query = supabase
        .from("membership_applications")
        .select("id, reference, organisation_name, contact_name, sector, city, status, created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(...pageRange(p))
      if (status !== "all") query = query.eq("status", status)
      // Only plain words reach the database filter (no PostgREST syntax such as , . ( ) or *).
      const term = q.normalize("NFKC").replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60)
      if (term) query = query.or(`organisation_name.ilike.%${term}%,contact_name.ilike.%${term}%,reference.ilike.%${term}%`)
      return query
    })(),
    supabase.from("membership_applications").select("status"),
  ])
  const rows = (data ?? []) as Row[]
  const counts = new Map<string, number>()
  for (const r of all ?? []) counts.set(r.status, (counts.get(r.status) ?? 0) + 1)
  const tabs = [...applicationStatuses, { value: "all", label: "All" }] as const

  return (
    <>
      <WorkspaceHeader
        title="Membership applications"
        description="Applications from the Join CEAZ form on the website. Contact details are personal data: use them only to process the application."
      />

      <ListToolbar
        basePath="/admin/applications"
        param="status"
        current={status}
        filters={tabs.map((t) => ({ value: t.value, label: t.label, count: t.value === "all" ? (all?.length ?? 0) : (counts.get(t.value) ?? 0) }))}
        q={q}
        filterLabel="Filter by status"
        searchLabel="Search applications"
        placeholder="Organisation, name or reference"
      />

      {deleted && <Banner>Application deleted.</Banner>}
      {error && <Banner kind="error">Could not load applications: {error.message}</Banner>}

      {rows.length === 0 ? (
        <EmptyState
          title={q ? "Nothing matches" : status === "new" ? "No new applications" : "Nothing here"}
          body={
            q
              ? "Try another name or reference."
              : "When someone applies on the website's Join CEAZ page, their application appears here."
          }
        />
      ) : (
        <ul className="divide-y divide-ws-line">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/applications/${r.id}`} className="group -mx-2.5 flex min-h-14 items-center gap-4 rounded-md px-2.5 py-2.5 hover:bg-ws-hover">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium group-hover:underline group-hover:underline-offset-4">
                    {r.organisation_name}
                  </span>
                  <span className="mt-0.5 block truncate text-[13px] text-ws-muted">
                    {r.contact_name} · {sectorLabel(r.sector)} · {r.city} · {shortDate(r.created_at, { relative: true })}
                  </span>
                </span>
                <ApplicationStatusPill status={r.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination
        page={p}
        total={count ?? 0}
        href={(n) => listHref("/admin/applications", { status, q }, n)}
        label="Application pages"
        noun={["application", "applications"]}
      />
    </>
  )
}
