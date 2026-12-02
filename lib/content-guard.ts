import "server-only"
import { after } from "next/server"
import { ZodError } from "zod"

/**
 * One bad entry in the dashboard must never take a whole page down.
 *
 * The loaders in content/ check every database row against its schema. With
 * these helpers a row that fails is left off the page instead of throwing:
 * the problem is logged and, on the live site, emailed as an alert (the same
 * ALERT_EMAIL as server errors, throttled the same way). Everything else on
 * the page still shows.
 */

/** A short, readable reason: "organisation: Too small: expected string to have >=1 characters". */
export function describeProblem(e: unknown): string {
  if (e instanceof ZodError) {
    return e.issues.map((i) => `${i.path.join(".") || "(entry)"}: ${i.message}`).join("; ")
  }
  return e instanceof Error ? e.message : String(e)
}

/** Logs a skipped entry and, on the live site, emails an alert after the response is sent. */
export function reportBadEntry(page: string, entry: string, e: unknown) {
  const message = `${entry}: ${describeProblem(e)}`
  console.error(`[content] left off ${page}: ${message}`)
  if (process.env.NODE_ENV !== "production") return
  const send = async () => {
    const { sendErrorAlert } = await import("./error-alerts")
    await sendErrorAlert({
      kind: "content",
      name: "Content problem",
      message,
      path: page,
      environment: process.env.VERCEL_ENV ? `${process.env.VERCEL_ENV} (${process.env.VERCEL_URL ?? ""})` : undefined,
    })
  }
  try {
    after(send)
  } catch {
    // Outside a request (a build): no alert, the log line above is enough.
  }
}

/**
 * Turns database rows into page items, leaving out any row that fails.
 * `name` labels a row in the alert, e.g. the story's title.
 */
export function keepValid<R, T>(page: string, rows: readonly R[], name: (r: R) => string, toItem: (r: R) => T): T[] {
  const out: T[] = []
  for (const r of rows) {
    try {
      out.push(toItem(r))
    } catch (e) {
      reportBadEntry(page, name(r), e)
    }
  }
  return out
}
