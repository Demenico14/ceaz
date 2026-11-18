import type { Metadata } from "next"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { classLabel, sectorLabel, subjectLabel } from "@/lib/admin/applications"
import { EmptyState, WorkspaceHeader, shortDate } from "@/components/admin/ui"
import { ApplicationStatusPill } from "@/components/admin/application-status"
import { CaretRight } from "@/components/admin/icons"
import { Banner, ListToolbar } from "@/components/admin/list-toolbar"
import { Pagination, PAGE_SIZE, listHref, pageNumber } from "@/components/admin/pagination"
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
const PAGE = PAGE_SIZE

type Row = {
  email: string
  name: string
  organisations: string[]
  phones: string[]
  job_title: string | null
  city: string | null
  sector: string | null
  establishment_class: string | null
  opted_in: boolean
  first_at: string
  last_at: string
  forms: number
  submissions: { id: string; kind: "application" | "message"; at: string; status: string; title?: string; subject?: string; reference: string }[]
}

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ q?: string; show?: string; page?: string }> }) {
  await requireStaff()
  const { q = "", show = "", page = "1" } = await searchParams
  const p = pageNumber(page)
  const supabase = await staffClient()
  const term = q.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}\s@.+-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60)

  // Grouped by email in the database (view contact_people), 50 people a page.
  let query = supabase
    .from("contact_people")
    .select("email, name, organisations, phones, job_title, city, sector, establishment_class, opted_in, first_at, last_at, forms, submissions", { count: "exact" })
    .order("last_at", { ascending: false })
    .range((p - 1) * PAGE, p * PAGE - 1)
  if (show === "opted-in") query = query.eq("opted_in", true)
  if (term) query = query.ilike("search", `%${term.replace(/[%_]/g, "")}%`)
  const [{ data, count, error }, everyone, optedIn] = await Promise.all([
    query,
    supabase.from("contact_people").select("email", { count: "exact", head: true }),
    supabase.from("contact_people").select("email", { count: "exact", head: true }).eq("opted_in", true),
  ])
  const shown: Contact[] = ((data ?? []) as Row[]).map((r) => ({
    email: r.email,
    name: r.name,
    organisations: r.organisations ?? [],
    jobTitle: r.job_title ?? undefined,
    phones: r.phones ?? [],
    city: r.city ?? undefined,
    sector: r.sector ?? undefined,
    establishmentClass: r.establishment_class ?? undefined,
    optedIn: r.opted_in,
    first: r.first_at,
    last: r.last_at,
    submissions: (r.submissions ?? []).map((s) => ({
      id: s.id,
      kind: s.kind,
      at: s.at,
      status: s.status,
      title: s.kind === "application" ? (s.title ?? "Membership application") : `Message: ${subjectLabel(s.subject ?? "")}`,
      detail: s.reference,
      href: s.kind === "application" ? `/admin/applications/${s.id}` : `/admin/messages/${s.id}`,
    })),
  }))
  const total = count ?? 0
  const allCount = everyone.count ?? 0
  const optedInCount = optedIn.count ?? 0
  const pageLink = (n: number) => listHref("/admin/contacts", { show, q }, n)

  return (
    <>
      <WorkspaceHeader
        title="Contacts"
        description="Everyone who has filled in a form on the website, one entry per email address, with all their applications and messages. Personal data: use it only to deal with what they asked for, and for news only if they opted in."
      />

      <ListToolbar
        basePath="/admin/contacts"
        param="show"
        current={show}
        filters={[
          { value: "", label: "Everyone", count: allCount },
          { value: "opted-in", label: "Opted in to news", count: optedInCount },
        ]}
        q={q}
        filterLabel="Filter contacts"
        searchLabel="Search contacts"
        placeholder="Name, organisation, email or phone"
      />

      {error && <Banner kind="error">Could not load contacts: {error.message}</Banner>}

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
                              <span className="block text-[13px] text-ws-muted">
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
      <Pagination page={p} total={total} href={pageLink} label="Contact pages" noun={["person", "people"]} />
    </>
  )
}
