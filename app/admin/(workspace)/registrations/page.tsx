import type { Metadata } from "next"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { EmptyState, WorkspaceHeader, shortDate } from "@/components/admin/ui"
import { Banner } from "@/components/admin/list-toolbar"
import { CaretRight } from "@/components/admin/icons"

export const metadata: Metadata = { title: "Registrations" }

type EventRow = { id: string; slug: string; title: string; date: string | null; status: string; registration_mode?: string; capacity?: number | null }

/**
 * Registrations by event: every event taking registrations on the website,
 * and any older event that still has some, with registrations, people and places left.
 */
export default async function RegistrationsPage() {
  await requireStaff()
  const supabase = await staffClient()
  // "*" so this page loads whether or not migration 030 has run.
  const [{ data: events }, regs] = await Promise.all([
    supabase.from("events").select("*").order("date", { ascending: false, nullsFirst: true }),
    supabase.from("event_registrations").select("event_id, attendees, status"),
  ])
  const pending = Boolean(regs.error)
  const byEvent = new Map<string, { forms: number; people: number }>()
  for (const r of regs.data ?? []) {
    if (r.status === "cancelled") continue
    const s = byEvent.get(r.event_id) ?? { forms: 0, people: 0 }
    s.forms += 1
    s.people += r.attendees
    byEvent.set(r.event_id, s)
  }
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Harare" })
  const list = ((events ?? []) as EventRow[]).filter((e) => e.registration_mode === "form" || byEvent.has(e.id))
  const upcoming = list.filter((e) => !e.date || e.date >= today).sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999"))
  const past = list.filter((e) => e.date && e.date < today)

  const row = (e: EventRow) => {
    const s = byEvent.get(e.id) ?? { forms: 0, people: 0 }
    const left = e.capacity ? Math.max(0, e.capacity - s.people) : null
    return (
      <li key={e.id}>
        <Link href={`/admin/registrations/${e.slug}`} className="group -mx-2.5 flex min-h-16 items-center gap-4 rounded-md px-2.5 py-2.5 hover:bg-ws-hover">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-medium group-hover:underline group-hover:underline-offset-4">{e.title}</span>
            <span className="mt-0.5 block truncate text-[13px] text-ws-muted">
              {e.date ? shortDate(e.date) : "Date not fixed"}
              {e.status !== "published" && " · Draft"}
              {e.registration_mode !== "form" && " · Website form switched off"}
            </span>
          </span>
          <span className="shrink-0 text-right">
            <span className="block text-[15px] font-semibold tabular-nums">
              {s.people} {s.people === 1 ? "person" : "people"}
            </span>
            <span className="block text-[13px] text-ws-muted tabular-nums">
              {left === null ? `${s.forms} ${s.forms === 1 ? "registration" : "registrations"}` : left === 0 ? "Full" : `${left} of ${e.capacity} places left`}
            </span>
          </span>
          <CaretRight aria-hidden className="h-4 w-4 shrink-0 text-ws-faint" />
        </Link>
      </li>
    )
  }

  return (
    <>
      <WorkspaceHeader
        title="Registrations"
        description="Who has registered for events through the website. Names, emails and phone numbers are personal data: use them only to run the event, and delete them once they're no longer needed."
      />
      {pending && (
        <Banner kind="error">
          Registrations aren&rsquo;t switched on yet. Your web developer needs to finish setting them up.
        </Banner>
      )}
      {list.length === 0 ? (
        <EmptyState
          title="No events take registrations yet"
          body="Open an event under Events and set Registration to “Form on the website”. Its registrations will appear here."
          action={{ href: "/admin/events", label: "Go to Events" }}
        />
      ) : (
        <>
          <section aria-labelledby="reg-upcoming" className="mb-10">
            <h2 id="reg-upcoming" className="mb-2 border-b border-ws-line pb-2 text-lg font-semibold">
              Upcoming
            </h2>
            {upcoming.length ? <ul className="divide-y divide-ws-line">{upcoming.map(row)}</ul> : <p className="py-3 text-sm text-ws-muted">None.</p>}
          </section>
          {past.length > 0 && (
            <section aria-labelledby="reg-past">
              <h2 id="reg-past" className="mb-2 border-b border-ws-line pb-2 text-lg font-semibold">
                Past
              </h2>
              <ul className="divide-y divide-ws-line">{past.map(row)}</ul>
            </section>
          )}
        </>
      )}
    </>
  )
}
