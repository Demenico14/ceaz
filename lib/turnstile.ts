import "server-only"

/**
 * Cloudflare Turnstile: an invisible check that a form is being sent by a
 * person, not a bot. Most visitors never see anything; a suspicious visitor
 * gets a one-click challenge. Free; keys from the Cloudflare dashboard
 * (Turnstile → Add widget), set in Vercel:
 *   NEXT_PUBLIC_TURNSTILE_SITE_KEY   shown to browsers
 *   TURNSTILE_SECRET_KEY             server-only
 * Without the keys the check is skipped (the other spam defences still apply).
 */

/** The hidden field the widget adds to the form. */
export const TURNSTILE_FIELD = "cf-turnstile-response"

type Result = { ok: true } | { ok: false; message: string }

export async function verifyTurnstile(token: string | undefined, ip: string, action: string): Promise<Result> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return { ok: true }

  if (!token) {
    return {
      ok: false,
      message: "Please wait a moment for the security check under the form to finish, then send again.",
    }
  }

  try {
    const body = new URLSearchParams({ secret, response: token })
    if (ip && ip !== "unknown") body.set("remoteip", ip)
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    })
    const data = (await res.json()) as { success: boolean; action?: string; "error-codes"?: string[] }
    // The token must be valid and issued for this form.
    if (data.success && (!data.action || data.action === action)) return { ok: true }
    const expired = data["error-codes"]?.some((c) => c === "timeout-or-duplicate")
    return {
      ok: false,
      message: expired
        ? "The security check expired. Please press send again."
        : "We couldn't confirm you're not a bot. Please try again, or email ceaz.zim@gmail.com.",
    }
  } catch {
    // If Cloudflare can't be reached, don't turn real people away: the
    // honeypot, timing and rate-limit checks still apply.
    return { ok: true }
  }
}
