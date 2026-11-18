import "server-only"
import { after } from "next/server"
import { site } from "@/content/site"

/**
 * Email from the website, sent through Resend (resend.com, free plan: 3,000 a
 * month). Used for:
 *   - telling CEAZ's inbox that a membership application or contact message
 *     has arrived (a summary and a dashboard link, never the message itself);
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

type Email = {
  to: string | string[]
  subject: string
  /** Short paragraphs of plain text. Each becomes a paragraph in the email. */
  paragraphs: string[]
  /** An optional button, e.g. "Open in the dashboard". */
  button?: { label: string; href: string }
  replyTo?: string
}

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY)
}

/** The inbox that hears about new applications and messages. */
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

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")

/** A plain, branded email that reads well in Gmail, Outlook and on phones. */
function render({ subject, paragraphs, button }: Email) {
  const body = paragraphs.map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.55;color:#231a19">${escape(p)}</p>`).join("")
  const cta = button
    ? `<p style="margin:20px 0 6px"><a href="${escape(button.href)}" style="display:inline-block;background:#5f0403;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:11px 18px;border-radius:6px">${escape(button.label)}</a></p>`
    : ""
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#f7f4f1;font-family:Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f4f1;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e7dfdc;border-radius:10px;overflow:hidden">
<tr><td style="background:#5f0403;padding:14px 22px;color:#ffffff;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase">${escape(site.shortName)} · ${escape(site.slogan)}</td></tr>
<tr><td style="padding:22px 22px 10px"><h1 style="margin:0 0 14px;font-size:19px;line-height:1.3;color:#231a19">${escape(subject)}</h1>${body}${cta}</td></tr>
<tr><td style="padding:12px 22px 18px;border-top:1px solid #e7dfdc;font-size:12px;color:#675a57">${escape(site.name)} · ${escape(site.domain)}<br>An automatic message from the website. Please don't reply to it.</td></tr>
</table></td></tr></table></body></html>`
  const text = [subject, "", ...paragraphs, ...(button ? ["", `${button.label}: ${button.href}`] : []), "", `${site.name} · ${site.domain}`].join("\n")
  return { html, text }
}

/** Sends now. Returns false (and logs) on failure; never throws. */
export async function sendEmail(email: Email): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  if (!key) return false
  const from = process.env.EMAIL_FROM || `${site.shortName} website <no-reply@${site.domain}>`
  try {
    const { html, text } = render(email)
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: Array.isArray(email.to) ? email.to : [email.to],
        subject: email.subject,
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
