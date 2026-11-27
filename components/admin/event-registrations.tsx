import { staffClient } from "@/lib/supabase/server"
import { EmptyState, buttonClass, shortDate } from "@/components/admin/ui"
import { Banner } from "@/components/admin/list-toolbar"
import { DeleteRegistrations, RegistrationStatus } from "@/components/admin/registration-controls"
import { ArrowSquareOut } from "@/components/admin/icons"

type Reg = {
  id: string
  reference: string
  name: string
  organisation: string
  job_title: string | null
  email: string
  phone: string
  attendees: number
  member: "yes" | "no" | "unsure"
  needs: string | null
  status: string
  created_at: string
}

const memberLabel = { yes: "Member", no: "Not a member", unsure: "Not sure" } as const

type EventRow = {
  id: string
  slug: string
  title: string
  capacity?: number | null
  registration_mode?: string
  registration_closes?: string | null
}

/**
 * An event's Registrations tab: who is coming, how many, needs, the waiting
 * list and status on the day; CSV download, and delete-all for admins.
 */
export async function EventRegistrations({ ev, isAdmin }: { ev: EventRow; isAdmin: boolean }) {
  const supabase = await staffClient()
  const slug = ev.slug
  const { data, error } = await supabase
    .from("event_registrations")
    .select("id, reference, name, organisation, job_title, email, phone, attendees, member, needs, status, created_at")
    .eq("event_id", ev.id)
    .order("created_at", { ascending: true })
  const regs = (data ?? []) as Reg[]
  // The people attending under each registration (migration 032; empty before it runs).
  const { data: attendeeRows } = regs.length
    ? await supabase.from("event_attendees").select("registration_id, position, name, job_title").in("registration_id", regs.map((r) => r.id)).order("position")
    : { data: [] }
  const namesFor = (id: string) =>
    (attendeeRows ?? []).filter((p) => p.registration_id === id).map((p) => (p.job_title ? `${p.name} (${p.job_title})` : p.name))
  const active = regs.filter((r) => r.status === "registered" || r.status === "attended")
  const people = active.reduce((n, r) => n + r.attendees, 0)
  const waiting = regs.filter((r) => r.status === "waitlisted").reduce((n, r) => n + r.attendees, 0)
  const attended = regs.filter((r) => r.status === "attended").reduce((n, r) => n + r.attendees, 0)
  const capacity = (ev.capacity as number | null | undefined) ?? null
  const withNeeds = regs.filter((r) => r.status !== "cancelled" && r.needs).length

  const stats = [
    { label: "People coming", value: String(people) },
    { label: capacity ? "Places left" : "Places", value: capacity ? String(Math.max(0, capacity - people)) : "No limit" },
    { label: "Waiting list", value: String(waiting) },
    { label: "Attended", value: String(attended) },
  ]

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[15px] text-ws-muted">
          {ev.registration_closes ? `Registration closes ${shortDate(ev.registration_closes)}.` : "Registration stays open until the event."}
        </p>
        <div className="flex flex-wrap gap-2">
          {regs.length > 0 && (
            <>
              <a href={`/admin/registrations/${slug}/export.csv?per=person`} className={buttonClass("outline")} download>
                Sign-in sheet (CSV)
              </a>
              <a href={`/admin/registrations/${slug}/export.csv`} className={buttonClass("quiet")} download>
                Bookings (CSV)
              </a>
            </>
          )}
          <a href={`/events/${slug}#register`} target="_blank" rel="noopener noreferrer" className={buttonClass("quiet")}>
            View the form <ArrowSquareOut aria-hidden className="h-4 w-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>

      {error && <Banner kind="error">Registrations aren&rsquo;t switched on yet. Your web developer needs to finish setting them up.</Banner>}
      {ev.registration_mode !== undefined && ev.registration_mode !== "form" && (
        <Banner>This event isn&rsquo;t taking registrations on the website. To turn the form on, open the Details tab and set Registration to &ldquo;Form on the website&rdquo;.</Banner>
      )}

      <dl className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg bg-ws-side px-4 py-3">
            <dt className="text-[13px] text-ws-muted">{s.label}</dt>
            <dd className="mt-0.5 text-2xl font-semibold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
      {withNeeds > 0 && (
        <p className="mb-4 text-sm text-ws-muted">
          {withNeeds === 1 ? "1 registration mentions" : `${withNeeds} registrations mention`} dietary or access needs (shown in each row).
        </p>
      )}

      {regs.length === 0 ? (
        <EmptyState title="No registrations yet" body="When someone registers on the event page, they appear here, and the office inbox gets an email." />
      ) : (
        <>
        {/* Phones: one stacked row per registration, status within reach (no sideways scrolling). */}
        <ul className="divide-y divide-ws-line sm:hidden" aria-label={`Registrations for ${ev.title}`}>
          {regs.map((r) => (
            <li key={r.id} className={r.status === "cancelled" ? "py-4 text-ws-muted" : "py-4"}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-ws-ink">
                    {r.name} <span className="font-normal text-ws-muted">· {r.attendees === 1 ? "1 person" : `${r.attendees} people`}</span>
                  </p>
                  <p className="text-[13px] text-ws-muted">
                    {[r.job_title, r.organisation].filter(Boolean).join(", ")} · {memberLabel[r.member]}
                  </p>
                </div>
                <RegistrationStatus id={r.id} status={r.status} name={r.name} place="m" />
              </div>
              <p className="mt-1.5 flex flex-wrap gap-x-4 text-[14px]">
                <a href={`mailto:${r.email}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
                  {r.email}
                </a>
                <a href={`tel:${r.phone}`} className="inline-flex min-h-11 items-center text-ws-muted underline underline-offset-4">
                  {r.phone}
                </a>
              </p>
              {namesFor(r.id).length > 0 && <p className="text-[13px]">Attending: {namesFor(r.id).join(", ")}</p>}
              {r.needs && <p className="text-[13px]">Needs: {r.needs}</p>}
              <p className="mt-1 text-[12px] text-ws-muted tabular-nums">
                {r.reference} · {shortDate(r.created_at, { relative: true })}
              </p>
            </li>
          ))}
        </ul>
        <div
          className="-mx-2.5 hidden overflow-x-auto rounded-md focus-visible:outline-2 focus-visible:outline-primary sm:block"
          role="region"
          aria-label={`Registrations for ${ev.title}, table`}
          tabIndex={0}
        >
          <table className="w-full min-w-[720px] border-collapse text-left text-[14px]">
            <caption className="sr-only">Registrations for {ev.title}</caption>
            <thead>
              <tr className="border-b border-ws-line text-[13px] text-ws-muted">
                <th scope="col" className="px-2.5 py-2 font-medium">Name</th>
                <th scope="col" className="px-2.5 py-2 font-medium">Contact</th>
                <th scope="col" className="px-2.5 py-2 text-right font-medium">People</th>
                <th scope="col" className="px-2.5 py-2 font-medium">Registered</th>
                <th scope="col" className="px-2.5 py-2 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ws-line">
              {regs.map((r) => (
                <tr key={r.id} className={r.status === "cancelled" ? "text-ws-muted" : undefined}>
                  <td className="px-2.5 py-3 align-top">
                    <span className="block font-medium text-ws-ink">{r.name}</span>
                    <span className="block text-[13px] text-ws-muted">
                      {[r.job_title, r.organisation].filter(Boolean).join(", ")} · {memberLabel[r.member]}
                    </span>
                    {namesFor(r.id).length > 0 && <span className="mt-1 block text-[13px]">Attending: {namesFor(r.id).join(", ")}</span>}
                    {r.needs && <span className="mt-1 block text-[13px]">Needs: {r.needs}</span>}
                  </td>
                  <td className="px-2.5 py-3 align-top">
                    <a href={`mailto:${r.email}`} className="block underline-offset-4 hover:underline">
                      {r.email}
                    </a>
                    <a href={`tel:${r.phone}`} className="block text-[13px] text-ws-muted underline-offset-4 hover:underline">
                      {r.phone}
                    </a>
                  </td>
                  <td className="px-2.5 py-3 text-right align-top tabular-nums">{r.attendees}</td>
                  <td className="px-2.5 py-3 align-top text-[13px] text-ws-muted">
                    {shortDate(r.created_at, { relative: true })}
                    <span className="block tabular-nums">{r.reference}</span>
                  </td>
                  <td className="px-2.5 py-3 text-right align-top">
                    <RegistrationStatus id={r.id} status={r.status} name={r.name} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      {isAdmin && regs.length > 0 && (
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-ws-line pt-6">
          <p className="max-w-[52ch] text-sm text-ws-muted">
            Once the event is over and you no longer need the list, delete it. The privacy notice says how long CEAZ keeps registrations.
          </p>
          <DeleteRegistrations eventId={ev.id} count={regs.length} title={ev.title} />
        </footer>
      )}
    </>
  )
}
