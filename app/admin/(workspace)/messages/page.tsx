import type { Metadata } from "next"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { messageStatuses, subjectLabel } from "@/lib/admin/applications"
import { EmptyState, WorkspaceHeader, buttonClass, shortDate } from "@/components/admin/ui"
import { ApplicationStatusPill } from "@/components/admin/application-status"
import { MagnifyingGlass } from "@/components/admin/icons"

export const metadata: Metadata = { title: "Messages" }

type Row = { id: string; name: string; organisation: string | null; subject: string; message: string; status: string; created_at: string }

/** Messages from the website's contact form, newest first. */
export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; deleted?: string }> }) {
  await requireStaff()
  const { status = "new", q = "", deleted } = await searchParams
  const supabase = await staffClient()
  const term = q.normalize("NFKC").replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60)

  let query = supabase
    .from("contact_messages")
    .select("id, name, organisation, subject, message, status, created_at")
    .order("created_at", { ascending: false })
  if (status !== "all") query = query.eq("status", status)
  if (term) query = query.or(`name.ilike.%${term}%,organisation.ilike.%${term}%,reference.ilike.%${term}%`)
  const [{ data, error }, { data: all }] = await Promise.all([query, supabase.from("contact_messages").select("status")])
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

      <div className="mb-3 flex flex-wrap items-center gap-3 border-b border-ws-line pb-3">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-1">
          {tabs.map((t) => {
            const current = status === t.value
            const n = t.value === "all" ? (all?.length ?? 0) : (counts.get(t.value) ?? 0)
            return (
              <Link
                key={t.value}
                href={`/admin/messages?${new URLSearchParams({ status: t.value, ...(q ? { q } : {}) })}`}
                aria-current={current ? "page" : undefined}
                className={buttonClass("quiet", current ? "bg-ws-hover font-semibold" : "text-ws-muted")}
              >
                {t.label}
                <span className="tabular-nums text-ws-muted">{n}</span>
              </Link>
            )
          })}
        </nav>
        <form role="search" className="ml-auto" action="/admin/messages">
          <input type="hidden" name="status" value={status} />
          <label className="relative block">
            <span className="sr-only">Search messages</span>
            <MagnifyingGlass className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ws-muted" aria-hidden />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Name, organisation or reference"
              className="h-9 w-64 rounded-md bg-ws-side pl-8 pr-3 text-sm placeholder:text-ws-muted hover:bg-ws-hover focus:bg-ws-page focus:shadow-[inset_0_0_0_1px_var(--color-ws-line)]"
            />
          </label>
        </form>
      </div>

      {deleted && (
        <p role="status" className="mb-4 rounded-md bg-ws-live px-3.5 py-2.5 text-sm text-ws-live-ink">
          Message deleted.
        </p>
      )}
      {error && (
        <p role="alert" className="mb-4 text-sm text-ws-danger">
          Could not load messages: {error.message}
        </p>
      )}

      {rows.length === 0 ? (
        <EmptyState
          title={q ? "Nothing matches" : status === "new" ? "No new messages" : "Nothing here"}
          body={q ? "Try another name or reference." : "When someone writes to CEAZ through the website's contact page, their message appears here."}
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
    </>
  )
}
