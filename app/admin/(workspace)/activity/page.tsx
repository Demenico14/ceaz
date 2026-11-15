import type { Metadata } from "next"
import Link from "next/link"
import { requireAdmin } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { auditAreas, describeChanges } from "@/lib/admin/audit"
import { EmptyState, WorkspaceHeader, buttonClass } from "@/components/admin/ui"

export const metadata: Metadata = { title: "Audit log" }

const PAGE = 50

type Entry = {
  id: number
  at: string
  actor_name: string
  action: string
  table_name: string
  row_id: string | null
  label: string
  changes: Record<string, unknown>
}

/**
 * Every change to the site's content, applications and people: who, what and
 * when. Written by the database itself, so it can't be skipped or edited.
 */
export default async function AuditLogPage({ searchParams }: { searchParams: Promise<{ area?: string; page?: string }> }) {
  await requireAdmin()
  const { area = "", page = "1" } = await searchParams
  const p = Math.max(1, Number(page) || 1)
  const supabase = await staffClient()
  const tables = Object.entries(auditAreas).filter(([, a]) => a.label === area).map(([t]) => t)
  let query = supabase
    .from("audit_log")
    .select("id, at, actor_name, action, table_name, row_id, label, changes", { count: "exact" })
    .order("at", { ascending: false })
    .range((p - 1) * PAGE, p * PAGE - 1)
  if (tables.length) query = query.in("table_name", tables)
  const { data, count, error } = await query
  const entries = (data ?? []) as Entry[]
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE))
  const areas = [...new Set(Object.values(auditAreas).map((a) => a.label))]

  // Group by day, like a journal.
  const days = new Map<string, Entry[]>()
  for (const e of entries) {
    const day = new Date(e.at).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Harare" })
    days.set(day, [...(days.get(day) ?? []), e])
  }

  const link = (params: Record<string, string>) => `/admin/activity?${new URLSearchParams(Object.entries(params).filter(([, v]) => v))}`

  return (
    <>
      <WorkspaceHeader
        title="Audit log"
        description="Every change to the website's content, membership applications and people: who made it and when. Entries can't be edited or deleted."
      />
      <nav aria-label="Filter by area" className="mb-6 flex flex-wrap gap-1 border-b border-ws-line pb-3">
        {["", ...areas].map((a) => (
          <Link
            key={a || "all"}
            href={link({ area: a })}
            aria-current={area === a ? "page" : undefined}
            className={buttonClass("quiet", area === a ? "bg-ws-hover font-semibold" : "text-ws-muted")}
          >
            {a || "Everything"}
          </Link>
        ))}
      </nav>

      {error && (
        <p role="alert" className="mb-4 text-sm text-ws-danger">
          Could not load the audit log: {error.message}
        </p>
      )}
      {entries.length === 0 ? (
        <EmptyState title="Nothing recorded yet" body="Changes appear here as soon as anyone saves, publishes or deletes something." />
      ) : (
        <div className="space-y-10">
          {[...days].map(([day, list]) => (
            <section key={day} aria-label={day}>
              <h2 className="mb-1 text-sm font-semibold text-ws-muted">{day}</h2>
              <ol className="divide-y divide-ws-line">
                {list.map((e) => {
                  const areaInfo = auditAreas[e.table_name]
                  const href = e.action !== "deleted" && e.row_id ? areaInfo?.href?.(e.row_id) : undefined
                  const what = describeChanges(e.changes)
                  return (
                    <li key={e.id} className="grid grid-cols-[52px_minmax(0,1fr)] gap-x-3 py-2.5 text-[15px]">
                      <time dateTime={e.at} className="pt-px text-[13px] tabular-nums text-ws-muted">
                        {new Date(e.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Harare" })}
                      </time>
                      <p className="min-w-0">
                        <span className="font-medium">{e.actor_name || "Someone"}</span> {e.action}{" "}
                        {href ? (
                          <Link href={href} className="underline decoration-ws-line underline-offset-4 hover:decoration-ws-ink">
                            {e.label || "an entry"}
                          </Link>
                        ) : (
                          <span>{e.label || "an entry"}</span>
                        )}
                        <span className="text-ws-muted">
                          {" "}
                          in {areaInfo?.label ?? e.table_name}
                          {e.action === "edited" && what ? ` (${what})` : ""}
                        </span>
                      </p>
                    </li>
                  )
                })}
              </ol>
            </section>
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Audit log pages" className="mt-10 flex items-center justify-between border-t border-ws-line pt-4 text-sm">
          {p > 1 ? <Link href={link({ area, page: String(p - 1) })} className={buttonClass("outline")}>Newer</Link> : <span />}
          <span className="text-ws-muted">
            Page {p} of {pages}
          </span>
          {p < pages ? <Link href={link({ area, page: String(p + 1) })} className={buttonClass("outline")}>Older</Link> : <span />}
        </nav>
      )}
    </>
  )
}
