import "server-only"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { photos, type Photo } from "./images"
import { categories as fallback, type MembershipCategory } from "./membership"
import { tbc } from "./placeholder"

/**
 * MEMBERSHIP CATEGORIES AND FEES — added, edited and removed by admins in the
 * dashboard (/admin → Membership fees). An empty fee keeps its
 * "[CEAZ to supply: …]" placeholder on the website.
 */

/** A category's photo: one of the site's own photos by key, or an uploaded photo's address. */
export function categoryPhoto(photo: string | null | undefined, name: string): Photo {
  if (photo && photo in photos) return photos[photo as keyof typeof photos]
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? ""
  if (photo && supabase && photo.startsWith(`${supabase}/storage/v1/object/public/images/`)) {
    return { src: photo, alt: `${name}: a CEAZ member's workplace`, credit: "CEAZ", sourceUrl: "" }
  }
  return photos.professionals
}

export async function getMembershipCategories(): Promise<{ categories: MembershipCategory[]; note: string }> {
  if (!supabaseConfigured()) return { categories: fallback, note: "" }
  const client = publicClient()
  const [rows, settings] = await Promise.all([
    client.from("membership_categories").select("id, name, who, examples, fee_usd, fee_zig, photo, position").order("position").order("name"),
    client.from("settings").select("value").eq("key", "membership_fees").maybeSingle(),
  ])
  if (rows.error) throw new Error(`Could not load membership categories from Supabase: ${rows.error.message}`)
  return {
    categories: rows.data.map((r) => ({
      key: r.id,
      name: r.name,
      who: r.who,
      examples: (r.examples ?? []).filter(Boolean),
      feeUsd: r.fee_usd.trim() || tbc("annual fee (USD)"),
      // Rates are set in US dollars; a ZiG figure shows only when one is entered.
      feeZig: r.fee_zig.trim(),
      photo: categoryPhoto(r.photo, r.name),
    })),
    note: String((settings.data?.value as { note?: string } | null)?.note ?? "").trim(),
  }
}
