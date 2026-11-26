import "server-only"
import { after } from "next/server"
import { site } from "@/content/site"
import { renderEmail, type EmailContent } from "@/lib/email-render"

/**
 * Email from the website, sent through Resend (resend.com, free plan: 3,000 a
 * month). Used for:
 *   - confirming an event registration to the person who registered, and
 *     telling CEAZ's inbox about it (a summary and a dashboard link);
 *   - telling CEAZ's inbox that a membership application has arrived
 *     (contact-page enquiries send no email: they're read in the dashboard) (a summary and a dashboard link, never the message itself);
 *   - telling a staff member when someone else changes their account
 *     (role, password, sign-outs, two-step sign-in), so they can raise the
 *     alarm if they didn't expect it.
 *
 * Dashboard invitations and password reset links are sent by Supabase, which
 * uses the same Resend account through SMTP (see docs/content-dashboard.md).
 *
 * Needs RESEND_API_KEY (server-only). Without it nothing is sent and nothing
 * breaks: the dashboard bell still shows new applications and messages.
 */

type Email = EmailContent & {
  to: string | string[]
  replyTo?: string
}

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY)
}

/** The inbox that hears about new membership applications. */
export function notifyInbox() {
  return process.env.NOTIFY_EMAIL || site.emails.general
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || site.url).replace(/\/$/, "")
}

/** A full link into the dashboard, e.g. dashboardLink("/admin/messages/…"). */
export function dashboardLink(path: string) {
  return `${siteUrl()}${path}`
}

/** Sends now. Returns false (and logs) on failure; never throws. */
export async function sendEmail(email: Email): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  if (!key) return false
  const from = process.env.EMAIL_FROM || `${site.shortName} website <no-reply@${site.domain}>`
  try {
    const { html, text } = renderEmail(email, site)
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: Array.isArray(email.to) ? email.to : [email.to],
        // One line only: no forged headers or extra lines from anything typed into a form.
        subject: email.subject.replace(/[\r\n\u2028\u2029]+/g, " ").slice(0, 200),
        html,
        text,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) {
      console.error(`[email] Resend refused "${email.subject}": ${res.status} ${(await res.text()).slice(0, 300)}`)
      return false
    }
    return true
  } catch (error) {
    console.error(`[email] could not send "${email.subject}":`, error)
    return false
  }
}

/**
 * Sends after the response has gone back, so a slow or failed email never
 * holds up the visitor or the dashboard.
 */
export function sendEmailLater(email: Email) {
  if (!emailConfigured()) return
  after(() => sendEmail(email).then(() => undefined))
}

/**
 * Website alerts (new applications and messages) are capped per day, so a
 * flood of form spam can't use up Resend's free allowance (100 a day, shared
 * with Supabase's invitations and password resets) and block those. Past the
 * cap, entries still arrive in the dashboard; only the email is skipped.
 * Counted in the database, so it holds across all servers.
 */
export const ALERTS_PER_DAY = 25

export async function alertsLeftToday(table: "membership_applications" | "contact_messages" | "event_registrations"): Promise<boolean> {
  try {
    const { serviceClient } = await import("@/lib/supabase/service")
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    const { count, error } = await serviceClient().from(table).select("id", { count: "exact", head: true }).gte("created_at", since)
    if (error || count === null) return false
    if (count > ALERTS_PER_DAY) {
      if (count === ALERTS_PER_DAY + 1) console.warn(`[email] more than ${ALERTS_PER_DAY} new ${table} in 24 hours: email alerts paused`)
      return false
    }
    return true
  } catch {
    return false
  }
}

/** Tells a staff member that someone else changed their account. */
export function notifyAccountChange(to: string | undefined, by: string, what: string) {
  if (!to) return
  sendEmailLater({
    to,
    subject: "A change to your CEAZ dashboard account",
    paragraphs: [
      `${by} ${what}.`,
      `If you expected this, there's nothing to do. If you didn't, tell a CEAZ super admin straight away.`,
    ],
    button: { label: "Open the dashboard", href: dashboardLink("/admin") },
  })
}
