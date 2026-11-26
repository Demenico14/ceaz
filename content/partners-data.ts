import "server-only"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { partners as fallback, type Partner } from "./partners"

/**
 * PARTNERS — added, edited, reordered and removed by admins in the dashboard
 * (Content → Partners). Read from Supabase; without Supabase settings, from
 * the offline copy in content/partners.ts.
 */
export async function getPartners(): Promise<Partner[]> {
  if (!supabaseConfigured()) return fallback
  const { data, error } = await publicClient()
    .from("partners")
    .select("name, short_name, relationship, url, profile_url, logo, logo_permission, position")
    .order("position")
    .order("name")
  if (error) throw new Error(`Could not load partners from Supabase: ${error.message}`)
  // A logo from anywhere but our own storage or /partners/ would break the page: show the name instead.
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? ""
  const safeLogo = (url: string | null) =>
    url && ((supabase && url.startsWith(`${supabase}/storage/v1/object/public/images/`)) || /^\/partners\/[\w.-]+$/.test(url)) ? url : null
  return data.map((r) => ({
    name: r.name,
    shortName: r.short_name,
    relationship: r.relationship,
    url: r.url,
    profile: r.profile_url ?? undefined,
    logo: safeLogo(r.logo),
    logoPermission: r.logo_permission,
  }))
}
