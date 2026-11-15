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
