import type { Metadata } from "next"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { EmptyState, StatusPill, WorkspaceHeader, buttonClass, shortDate } from "@/components/admin/ui"
import { Plus } from "@/components/admin/icons"

export const metadata: Metadata = { title: "Wages" }

type Row = { id: string; title: string; status: "draft" | "current" | "superseded"; effective_from: string; effective_to: string | null; verified_by: string | null; source_instrument: string }

export default async function WagesAdminPage() {
  const staff = await requireStaff()
  const supabase = await staffClient()
  const { data } = await supabase
    .from("wage_schedules")
    .select("id, title, status, effective_from, effective_to, verified_by, source_instrument")
    .order("effective_from", { ascending: false })
  const rows = (data ?? []) as Row[]
  const groups = [
    { key: "current", label: "In force", rows: rows.filter((r) => r.status === "current"), empty: "No schedule is live. The wages page says the current schedule is to be published." },
    { key: "draft", label: "Drafts", rows: rows.filter((r) => r.status === "draft"), empty: "No drafts." },
    { key: "superseded", label: "Archive", rows: rows.filter((r) => r.status === "superseded"), empty: "Nothing archived." },
  ]
  return (
    <>
      <WorkspaceHeader
        title="Wages"
        description={
          staff.role === "admin"
            ? "Minimum wage schedules. Type a new one in as a draft, have every figure checked against the signed source, then make it current."
            : "Minimum wage schedules. Type a new one in as a draft and have every figure checked; an admin then puts it live."
        }
        actions={
          <Link href="/admin/wages/new" className={buttonClass("primary")}>
            <Plus className="h-4 w-4" aria-hidden /> New schedule
          </Link>
        }
      />
      {rows.length === 0 && (
        <EmptyState title="No wage schedules yet" body="Start a draft from the signed NEC instrument or circular." action={{ href: "/admin/wages/new", label: "New schedule" }} />
      )}
      {rows.length > 0 &&
        groups.map((g) => (
          <section key={g.key} aria-labelledby={`w-${g.key}`} className="mb-10">
            <h2 id={`w-${g.key}`} className="mb-1 border-b border-ws-line pb-2 text-lg font-semibold">
              {g.label}
            </h2>
            {g.rows.length === 0 ? (
              <p className="py-3 text-sm text-ws-muted">{g.empty}</p>
            ) : (
              <ul className="divide-y divide-ws-line">
                {g.rows.map((r) => (
                  <li key={r.id}>
                    <Link href={`/admin/wages/${r.id}`} className="group -mx-2.5 flex min-h-14 items-center gap-4 rounded-md px-2.5 py-2.5 hover:bg-ws-hover">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-medium group-hover:underline group-hover:underline-offset-4">{r.title}</span>
                        <span className="mt-0.5 block truncate text-[13px] text-ws-muted">
                          From {shortDate(r.effective_from)}
                          {r.effective_to ? ` to ${shortDate(r.effective_to)}` : ""} · {r.source_instrument}
                        </span>
                      </span>
                      {r.status === "draft" && !r.verified_by ? <StatusPill status="check" /> : <StatusPill status={r.status} />}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
    </>
  )
}
