import type { Metadata } from "next"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { classLabel, sectorLabel, subjectLabel } from "@/lib/admin/applications"
import { EmptyState, WorkspaceHeader, buttonClass, shortDate } from "@/components/admin/ui"
import { ApplicationStatusPill } from "@/components/admin/application-status"
import { CaretRight, MagnifyingGlass } from "@/components/admin/icons"
import { telHref } from "@/content/site"

export const metadata: Metadata = { title: "Contacts" }

type Submission = {
  id: string
  kind: "application" | "message"
  at: string
  status: string
  title: string
  detail: string
  href: string
}
type Contact = {
  email: string
  name: string
  organisations: string[]
  jobTitle?: string
  phones: string[]
  city?: string
  sector?: string
  establishmentClass?: string
  optedIn: boolean
  first: string
  last: string
  submissions: Submission[]
}

/**
 * Everyone who has filled in a form on the website (membership applications
 * and contact messages), one entry per email address, newest first.
 */
export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ q?: string; show?: string }> }) {
  await requireStaff()
  const { q = "", show = "" } = await searchParams
  const supabase = await staffClient()
  const [{ data: apps, error: e1 }, { data: msgs, error: e2 }] = await Promise.all([
    supabase
      .from("membership_applications")
      .select("id, reference, organisation_name, sector, establishment_class, city, contact_name, job_title, email, phone, consent_updates, status, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("contact_messages")
      .select("id, reference, name, organisation, email, phone, subject, status, created_at")
      .order("created_at", { ascending: false }),
  ])

  // Group by email address (case-insensitive). Newest details win.
  const people = new Map<string, Contact>()
  const touch = (email: string, at: string, init: () => Omit<Contact, "submissions" | "first" | "last" | "email">) => {
    const key = email.trim().toLowerCase()
    let c = people.get(key)
    if (!c) {
      c = { email: key, ...init(), first: at, last: at, submissions: [] }
      people.set(key, c)
    }
    if (at < c.first) c.first = at
    if (at > c.last) c.last = at
    return c
  }
  for (const a of apps ?? []) {
    const c = touch(a.email, a.created_at, () => ({
      name: a.contact_name,
      organisations: [],
      jobTitle: a.job_title,
      phones: [],
      city: a.city,
      sector: a.sector,
      establishmentClass: a.establishment_class,
      optedIn: false,
    }))
    if (!c.organisations.includes(a.organisation_name)) c.organisations.push(a.organisation_name)
    if (a.phone && !c.phones.includes(a.phone)) c.phones.push(a.phone)
    c.jobTitle ??= a.job_title
    c.city ??= a.city
    c.sector ??= a.sector
    c.establishmentClass ??= a.establishment_class
    c.optedIn ||= a.consent_updates
    c.submissions.push({
      id: a.id,
      kind: "application",
      at: a.created_at,
      status: a.status,
      title: `Membership application: ${a.organisation_name}`,
      detail: a.reference,
      href: `/admin/applications/${a.id}`,
    })
  }
  for (const m of msgs ?? []) {
    const c = touch(m.email, m.created_at, () => ({ name: m.name, organisations: [], phones: [], optedIn: false }))
    if (m.organisation && !c.organisations.includes(m.organisation)) c.organisations.push(m.organisation)
    if (m.phone && !c.phones.includes(m.phone)) c.phones.push(m.phone)
    c.submissions.push({
      id: m.id,
      kind: "message",
      at: m.created_at,
      status: m.status,
      title: `Message: ${subjectLabel(m.subject)}`,
      detail: m.reference,
      href: `/admin/messages/${m.id}`,
    })
  }

  const term = q.trim().toLowerCase()
  const all = [...people.values()].sort((a, b) => b.last.localeCompare(a.last))
  for (const c of all) c.submissions.sort((a, b) => b.at.localeCompare(a.at))
  const shown = all.filter(
    (c) =>
      (show !== "opted-in" || c.optedIn) &&
      (!term || [c.name, c.email, ...c.organisations, ...c.phones].some((v) => v.toLowerCase().includes(term))),
  )
  const optedInCount = all.filter((c) => c.optedIn).length
  const error = e1 ?? e2

  return (
    <>
      <WorkspaceHeader
        title="Contacts"
        description="Everyone who has filled in a form on the website, one entry per email address, with all their applications and messages. Personal data: use it only to deal with what they asked for, and for news only if they opted in."
      />

      <div className="mb-3 flex flex-wrap items-center gap-3 border-b border-ws-line pb-3">
        <nav aria-label="Filter contacts" className="flex flex-wrap gap-1">
          {[
            { value: "", label: "Everyone", n: all.length },
            { value: "opted-in", label: "Opted in to news", n: optedInCount },
          ].map((t) => (
            <Link
              key={t.value || "all"}
              href={`/admin/contacts?${new URLSearchParams({ ...(t.value ? { show: t.value } : {}), ...(q ? { q } : {}) })}`}
              aria-current={show === t.value ? "page" : undefined}
              className={buttonClass("quiet", show === t.value ? "bg-ws-hover font-semibold" : "text-ws-muted")}
            >
              {t.label}
              <span className="tabular-nums text-ws-muted">{t.n}</span>
            </Link>
          ))}
        </nav>
        <form role="search" className="ml-auto" action="/admin/contacts">
          {show && <input type="hidden" name="show" value={show} />}
          <label className="relative block">
            <span className="sr-only">Search contacts</span>
            <MagnifyingGlass className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ws-muted" aria-hidden />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Name, organisation, email or phone"
              className="h-9 w-72 max-w-full rounded-md bg-ws-side pl-8 pr-3 text-sm placeholder:text-ws-muted hover:bg-ws-hover focus:bg-ws-page focus:shadow-[inset_0_0_0_1px_var(--color-ws-line)]"
            />
          </label>
        </form>
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm text-ws-danger">
          Could not load contacts: {error.message}
        </p>
      )}

      {shown.length === 0 ? (
        <EmptyState
          title={term || show ? "Nobody matches" : "No contacts yet"}
          body={
            term || show
              ? "Try another name, or show everyone."
              : "When someone applies for membership or sends a message on the website, they appear here."
          }
        />
      ) : (
        <ul className="divide-y divide-ws-line">
          {shown.map((c) => (
            <li key={c.email}>
              <details className="group">
                <summary className="-mx-2.5 flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-md px-2.5 py-3 hover:bg-ws-hover [&::-webkit-details-marker]:hidden">
                  <span
                    aria-hidden
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ws-select text-[13px] font-semibold text-primary"
                  >
                    {c.name
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((w) => w[0]?.toUpperCase())
                      .join("")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">
                      {c.name}
                      {c.organisations[0] && <span className="font-normal text-ws-muted"> · {c.organisations.join(", ")}</span>}
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] text-ws-muted">
                      {c.email} · {c.submissions.length} {c.submissions.length === 1 ? "form" : "forms"} · last {shortDate(c.last, { relative: true })}
                      {c.optedIn ? " · opted in to news" : ""}
                    </span>
                  </span>
                  <CaretRight className="h-4 w-4 shrink-0 text-ws-muted transition-transform group-open:rotate-90" aria-hidden />
                </summary>

                <div className="mb-4 mt-1 grid gap-6 rounded-lg bg-ws-side p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:p-5">
                  <dl className="grid grid-cols-[110px_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[14px]">
                    <dt className="text-ws-muted">Email</dt>
                    <dd className="break-words">
                      <a href={`mailto:${c.email}`} className="text-primary underline underline-offset-4">
                        {c.email}
                      </a>
                    </dd>
                    <dt className="text-ws-muted">Phone</dt>
                    <dd>
                      {c.phones.length === 0
                        ? "Not given"
                        : c.phones.map((p, i) => (
                            <span key={p}>
                              {i > 0 && ", "}
                              <a href={telHref(p)} className="text-primary underline underline-offset-4">
                                {p}
                              </a>
                            </span>
                          ))}
                    </dd>
                    {c.jobTitle && (
                      <>
                        <dt className="text-ws-muted">Job title</dt>
                        <dd>{c.jobTitle}</dd>
                      </>
                    )}
                    {c.organisations.length > 0 && (
                      <>
                        <dt className="text-ws-muted">Organisation</dt>
                        <dd>{c.organisations.join(", ")}</dd>
                      </>
                    )}
                    {c.sector && (
                      <>
                        <dt className="text-ws-muted">Sector</dt>
                        <dd>
                          {sectorLabel(c.sector)}
                          {c.establishmentClass ? `, ${classLabel(c.establishmentClass)}` : ""}
                        </dd>
                      </>
                    )}
                    {c.city && (
                      <>
                        <dt className="text-ws-muted">City or town</dt>
                        <dd>{c.city}</dd>
                      </>
                    )}
                    <dt className="text-ws-muted">News and alerts</dt>
                    <dd>{c.optedIn ? "Opted in" : "Not opted in"}</dd>
                    <dt className="text-ws-muted">First contact</dt>
                    <dd>{shortDate(c.first)}</dd>
                  </dl>
                  <div>
                    <p className="mb-1.5 text-[13px] font-semibold text-ws-muted">Forms filled in</p>
                    <ul className="divide-y divide-ws-line rounded-md bg-ws-page">
                      {c.submissions.map((s) => (
                        <li key={s.id}>
                          <Link href={s.href} className="flex items-center gap-3 px-3 py-2.5 hover:bg-ws-hover">
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[14px] font-medium">{s.title}</span>
                              <span className="block text-[12px] text-ws-muted">
                                {shortDate(s.at)} · {s.detail}
                              </span>
                            </span>
                            <ApplicationStatusPill status={s.status} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-[13px] text-ws-muted" role="status">
        {shown.length} {shown.length === 1 ? "person" : "people"}
      </p>
    </>
  )
}
