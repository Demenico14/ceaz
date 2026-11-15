import "server-only"
import { createClient } from "@supabase/supabase-js"
import { supabaseUrl } from "./env"

/**
 * Service-role client. Bypasses Row Level Security, so it is used for one
 * job only: inviting and removing people, after the caller has been checked
 * as an admin. The key is server-only (no NEXT_PUBLIC_ prefix).
 */
export function serviceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set, so people cannot be invited yet.")
  return createClient(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } })
}
