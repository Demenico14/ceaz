import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { classLabel, heardAboutLabel, sectorLabel, type ApplicationStatus } from "@/lib/admin/applications"
import { shortDate } from "@/components/admin/ui"
import { ApplicationStatusPill } from "@/components/admin/application-status"
import { ApplicationActions } from "@/components/admin/application-actions"
import { CaretRight, EnvelopeSimple } from "@/components/admin/icons"
import { telHref } from "@/content/site"

export const metadata: Metadata = { title: "Membership application" }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** One application, read like a document: who they are, how to reach them, and where it stands. */
export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!UUID.test(id)) notFound()
  const staff = await requireStaff()
  const supabase = await staffClient()
  const { data: a } = await supabase.from("membership_applications").select("*").eq("id", id).maybeSingle()
  if (!a) notFound()
  let editedBy: string | null = null
  if (a.updated_by) {
    const { data: who } = await supabase.from("profiles").select("full_name").eq("id", a.updated_by).maybeSingle()
    editedBy = who?.full_name || null
  }

  const organisation: [string, React.ReactNode][] = [
    ["Registered name", a.organisation_name],
    ["Trading name", a.trading_name || "—"],
    ["Sector", sectorLabel(a.sector)],
    ["Establishment class", classLabel(a.establishment_class)],
    ["Employees", Number(a.employees).toLocaleString("en-GB")],
    ["NEC registration", a.nec_registration || "Not given"],
    ["City or town", a.city],
    ["Physical address", a.physical_address],
  ]
  const contact: [string, React.ReactNode][] = [
    ["Name", a.contact_name],
    ["Job title", a.job_title],
    [
      "Email",
      <a key="e" href={`mailto:${a.email}?subject=${encodeURIComponent(`Your CEAZ membership application (${a.reference})`)}`} className="text-primary underline underline-offset-4">
        {a.email}
      </a>,
    ],
    [
      "Phone",
      <a key="p" href={telHref(a.phone)} className="text-primary underline underline-offset-4">
        {a.phone}
      </a>,
    ],
    ["Heard about CEAZ", heardAboutLabel(a.heard_about) || "Not given"],
    ["News and wage alerts", a.consent_updates ? "Yes, opted in" : "No"],
  ]

  return (
    <>
      <h1 className="sr-only">Membership application from {a.organisation_name}</h1>
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-1 text-sm text-ws-muted">
        <Link href="/admin/applications" className="rounded px-1 hover:bg-ws-hover hover:text-ws-ink">
          Membership applications
        </Link>
        <CaretRight className="h-3.5 w-3.5" aria-hidden />
        <span className="truncate text-ws-ink" aria-current="page">
          {a.reference}
        </span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p aria-hidden className="text-[2.25rem] font-bold leading-[1.15] tracking-[-0.015em]">
            {a.organisation_name}
          </p>
          <p className="mt-2 text-[15px] text-ws-muted">
            Applied {shortDate(a.created_at)} · reference <span className="font-medium text-ws-ink">{a.reference}</span>
          </p>
        </div>
        <ApplicationStatusPill status={a.status as ApplicationStatus} className="mt-3" />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <a
          href={`mailto:${a.email}?subject=${encodeURIComponent(`Your CEAZ membership application (${a.reference})`)}`}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
        >
          <EnvelopeSimple className="h-4 w-4" aria-hidden /> Email {a.contact_name.split(" ")[0]}
        </a>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-10">
          <Facts title="Organisation" rows={organisation} />
          <Facts title="Contact person" rows={contact} />
        </div>
        <ApplicationActions
          id={a.id}
          initial={{ status: a.status as ApplicationStatus, notes: a.notes ?? "" }}
          canDelete={staff.role === "admin"}
          edited={a.updated_by ? `Last updated ${shortDate(a.updated_at, { relative: true }).toLowerCase()}${editedBy ? ` by ${editedBy}` : ""}.` : null}
        />
      </div>
    </>
  )
}

function Facts({ title, rows }: { title: string; rows: [string, React.ReactNode][] }) {
  const id = `facts-${title.toLowerCase().replace(/\s+/g, "-")}`
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="border-b border-ws-line pb-2 text-lg font-semibold">
        {title}
      </h2>
      <dl className="mt-1">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-x-3 py-2 sm:grid-cols-[180px_minmax(0,1fr)]">
            <dt className="text-[14px] text-ws-muted">{label}</dt>
            <dd className="min-w-0 break-words text-[15px]">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
