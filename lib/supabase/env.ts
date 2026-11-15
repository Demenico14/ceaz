/**
 * Supabase settings from the environment (see .env.example and
 * docs/content-dashboard.md). When they are missing, the public site falls
 * back to the content files in content/data/ and the dashboard explains how
 * to connect Supabase.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
export const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ""

export function supabaseConfigured() {
  return Boolean(supabaseUrl && supabasePublishableKey)
}

/** Cache tag on every public content read; the dashboard expires it after each change. */
export const CONTENT_TAG = "content"

/**
 * Session cookies for the dashboard. The browser never talks to Supabase Auth
 * directly (everything goes through the server), so the cookies can be
 * HttpOnly: scripts on the page, including any injected ones, can't read them.
 */
export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
}
