import type { Metadata } from "next"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { applicationStatuses, sectorLabel, type ApplicationStatus } from "@/lib/admin/applications"
import { EmptyState, WorkspaceHeader, buttonClass, shortDate } from "@/components/admin/ui"
import { ApplicationStatusPill } from "@/components/admin/application-status"
import { MagnifyingGlass } from "@/components/admin/icons"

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
export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; deleted?: string }> }) {
  await requireStaff()
  const { status = "new", q = "", deleted } = await searchParams
  const supabase = await staffClient()

  const [{ data, error }, { data: all }] = await Promise.all([
    (() => {
      let query = supabase
        .from("membership_applications")
        .select("id, reference, organisation_name, contact_name, sector, city, status, created_at")
        .order("created_at", { ascending: false })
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

      <div className="mb-3 flex flex-wrap items-center gap-3 border-b border-ws-line pb-3">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-1">
          {tabs.map((t) => {
            const current = status === t.value
            const n = t.value === "all" ? (all?.length ?? 0) : (counts.get(t.value) ?? 0)
            return (
              <Link
                key={t.value}
                href={`/admin/applications?${new URLSearchParams({ status: t.value, ...(q ? { q } : {}) })}`}
                aria-current={current ? "page" : undefined}
                className={buttonClass("quiet", current ? "bg-ws-hover font-semibold" : "text-ws-muted")}
              >
                {t.label}
                <span className="tabular-nums text-ws-muted">{n}</span>
              </Link>
            )
          })}
        </nav>
        <form role="search" className="ml-auto" action="/admin/applications">
          <input type="hidden" name="status" value={status} />
          <label className="relative block">
            <span className="sr-only">Search applications</span>
            <MagnifyingGlass className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ws-muted" aria-hidden />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Organisation, name or reference"
              className="h-9 w-64 rounded-md bg-ws-side pl-8 pr-3 text-sm placeholder:text-ws-muted hover:bg-ws-hover focus:bg-ws-page focus:shadow-[inset_0_0_0_1px_var(--color-ws-line)]"
            />
          </label>
        </form>
      </div>

      {deleted && (
        <p role="status" className="mb-4 rounded-md bg-ws-live px-3.5 py-2.5 text-sm text-ws-live-ink">
          Application deleted.
        </p>
      )}
      {error && (
        <p role="alert" className="mb-4 text-sm text-ws-danger">
          Could not load applications: {error.message}
        </p>
      )}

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
    </>
  )
}
