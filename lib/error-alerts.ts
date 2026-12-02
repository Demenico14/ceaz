/**
 * Error alerts: when something fails on the live site's server (a page, a
 * dashboard save, a form, the database), email whoever looks after the site,
 * through the same Resend account the site already uses. Wired up in
 * instrumentation.ts (Next.js's onRequestError hook).
 *
 * Needs RESEND_API_KEY and ALERT_EMAIL (the developer's inbox, comma-separated
 * for more than one). Without ALERT_EMAIL, errors are only logged (Vercel →
 * Logs), as before.
 *
 * Privacy: an alert names the page (without its ?query, which can hold
 * private links such as unsubscribe tokens), the error and a reference to
 * find it in Vercel's logs. It never includes cookies, headers or anything a
 * visitor typed.
 *
 * Noise control: the same error is emailed at most once every 6 hours, and
 * no more than 10 alerts an hour per server.
 */

export type ErrorReport = {
  message: string
  name?: string
  digest?: string
  method?: string
  path?: string
  routePath?: string
  routeType?: string
  environment?: string
  at?: Date
  /** "content": a bad entry was left off a page that still loaded (lib/content-guard.ts). */
  kind?: "content"
}

const SAME_ERROR_EVERY_MS = 6 * 3600_000
const MAX_PER_HOUR = 10
const sentAt = new Map<string, number>()
let hourStart = 0
let hourCount = 0

/** The address without its query string or fragment. */
export function pathOnly(path: string | undefined): string {
  if (!path) return "(unknown page)"
  return path.split(/[?#]/)[0] || "/"
}

/** Errors that are the same problem share a signature, so they're emailed once. */
export function signature(r: ErrorReport): string {
  const where = r.routePath ?? pathOnly(r.path)
  // Numbers and ids vary between occurrences of the same bug.
  const what = `${r.name ?? "Error"}: ${r.message}`.replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, "<id>").replace(/\d+/g, "<n>")
  return `${where}|${what}`.slice(0, 300)
}

/** Whether this one may be emailed now (and records it if so). */
export function shouldSend(r: ErrorReport, now = Date.now()): boolean {
  const key = signature(r)
  const last = sentAt.get(key)
  if (last && now - last < SAME_ERROR_EVERY_MS) return false
  if (now - hourStart >= 3600_000) {
    hourStart = now
    hourCount = 0
  }
  if (hourCount >= MAX_PER_HOUR) return false
  hourCount++
  sentAt.set(key, now)
  if (sentAt.size > 500) sentAt.delete(sentAt.keys().next().value as string)
  return true
}

/** For tests. */
export function resetThrottle() {
  sentAt.clear()
  hourStart = 0
  hourCount = 0
}

/** Subject and plain-text body for one alert. */
export function formatAlert(r: ErrorReport): { subject: string; text: string } {
  const where = pathOnly(r.path)
  const what = `${r.name && r.name !== "Error" ? `${r.name}: ` : ""}${r.message}`.replace(/[\r\n]+/g, " ").slice(0, 600)
  const when = (r.at ?? new Date()).toLocaleString("en-GB", {
    timeZone: "Africa/Harare",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
  if (r.kind === "content") {
    return {
      subject: `CEAZ site: an entry was left off ${where}`.slice(0, 150),
      text: [
        `An entry in the dashboard has a problem, so the CEAZ website left it off the page.`,
        `The page itself still loaded for visitors.`,
        "",
        `When:   ${when} (Harare time)`,
        `Where:  ${where}`,
        `Problem: ${what}`,
        ...(r.environment ? [`Site:   ${r.environment}`] : []),
        "",
        "Fix the entry in the dashboard and it will show again. The same problem won't be emailed again for 6 hours.",
      ].join("\n"),
    }
  }
  const kind = r.routeType === "action" ? "a dashboard or form action" : r.routeType === "route" ? "a server route" : r.routeType === "proxy" ? "the sign-in gate" : "a page"
  return {
    subject: `CEAZ site error: ${where}`.slice(0, 150),
    text: [
      `Something failed on the CEAZ website's server.`,
      "",
      `When:   ${when} (Harare time)`,
      `Where:  ${r.method ?? "GET"} ${where}${r.routePath && r.routePath !== where ? ` (route ${r.routePath})` : ""}, in ${kind}`,
      `Error:  ${what}`,
      ...(r.digest ? [`Ref:    ${r.digest} (search for it in Vercel → Logs)`] : []),
      ...(r.environment ? [`Site:   ${r.environment}`] : []),
      "",
      "The same error won't be emailed again for 6 hours. Visitors saw the site's error page;",
      "nothing they typed is included here.",
    ].join("\n"),
  }
}

/** Emails the alert, if set up and not throttled. Never throws. */
export async function sendErrorAlert(r: ErrorReport): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  const to = (process.env.ALERT_EMAIL ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
  if (!key || !to.length || !shouldSend(r)) return false
  const { subject, text } = formatAlert(r)
  const from = (process.env.EMAIL_FROM || "CEAZ website <no-reply@ceaz.co.zw>").replace(/<([^>]+)>/, "<$1>").replace(/^[^<]*</, "CEAZ site alerts <")
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text }),
      signal: AbortSignal.timeout(8_000),
    })
    return res.ok
  } catch {
    return false
  }
}
