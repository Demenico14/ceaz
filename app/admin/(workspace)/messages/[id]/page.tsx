import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { subjectLabel } from "@/lib/admin/applications"
import { inSentence } from "@/components/admin/ui"
import { ApplicationStatusPill } from "@/components/admin/application-status"
import { FollowUpPanel } from "@/components/admin/follow-up-panel"
import { CaretRight, EnvelopeSimple } from "@/components/admin/icons"
import { telHref } from "@/content/site"

export const metadata: Metadata = { title: "Message" }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** One message, read like a letter: who wrote, about what, and how to reply. */
export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!UUID.test(id)) notFound()
  const staff = await requireStaff()
  const supabase = await staffClient()
  const { data: m } = await supabase.from("contact_messages").select("*").eq("id", id).maybeSingle()
  if (!m) notFound()
  let editedBy: string | null = null
  if (m.updated_by) {
    const { data: who } = await supabase.from("profiles").select("full_name").eq("id", m.updated_by).maybeSingle()
    editedBy = who?.full_name || null
  }
  const replySubject = encodeURIComponent(`Re: ${subjectLabel(m.subject)} (${m.reference})`)
  const replyBody = encodeURIComponent(`Dear ${m.name.split(" ")[0]},\n\nThank you for contacting CEAZ.\n\n\n\nKind regards,\n`)

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-1 text-sm text-ws-muted">
        <Link href="/admin/messages" className="rounded px-1 hover:bg-ws-hover hover:text-ws-ink">
          Messages
        </Link>
        <CaretRight className="h-3.5 w-3.5" aria-hidden />
        <span className="truncate text-ws-ink" aria-current="page">
          {m.reference}
        </span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.015em]">
              {subjectLabel(m.subject)}
            </h1>
            <ApplicationStatusPill status={m.status} className="mt-2" />
          </div>
          <dl className="mt-4 grid gap-x-3 gap-y-1.5 text-[15px] sm:grid-cols-[110px_minmax(0,1fr)]">
            <dt className="text-ws-muted">From</dt>
            <dd>
              <span className="font-medium">{m.name}</span>
              {m.organisation ? `, ${m.organisation}` : ""}
            </dd>
            <dt className="text-ws-muted">Email</dt>
            <dd className="break-words">
              <a href={`mailto:${m.email}`} className="text-primary underline underline-offset-4">
                {m.email}
              </a>
            </dd>
            {m.phone && (
              <>
                <dt className="text-ws-muted">Phone</dt>
                <dd>
                  <a href={telHref(m.phone)} className="text-primary underline underline-offset-4">
                    {m.phone}
                  </a>
                </dd>
              </>
            )}
            <dt className="text-ws-muted">News alerts</dt>
            <dd>{m.consent_updates ? "Yes, opted in" : "No"}</dd>
            <dt className="text-ws-muted">Sent</dt>
            <dd>
              {new Date(m.created_at).toLocaleString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Africa/Harare",
              })}
              <span className="text-ws-muted"> · {m.reference}</span>
            </dd>
          </dl>

          {/* The message itself, as plain text: never interpreted as HTML. */}
          <div className="mt-8 whitespace-pre-wrap break-words rounded-lg bg-ws-side px-5 py-4 text-[16px] leading-[1.7]">{m.message}</div>

          <a
            href={`mailto:${m.email}?subject=${replySubject}&body=${replyBody}`}
            className="mt-6 inline-flex min-h-10 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            <EnvelopeSimple className="h-4 w-4" aria-hidden /> Reply by email
          </a>
          <p className="mt-2 text-[13px] text-ws-muted">Opens your email app with the subject and reference filled in. Then mark it Replied.</p>
        </article>

        <FollowUpPanel
          kind="message"
          id={m.id}
          initial={{ status: m.status, notes: m.notes ?? "" }}
          canDelete={staff.isAdmin}
          edited={m.updated_by ? `Last updated ${inSentence(m.updated_at)}${editedBy ? ` by ${editedBy}` : ""}.` : null}
        />
      </div>
    </>
  )
}
