import "server-only"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { categories, type MembershipCategory } from "./membership"

/**
 * MEMBERSHIP FEES — edited by admins in the dashboard (/admin → Membership
 * fees), stored in settings under "membership_fees". A category with no
 * figure keeps its "[CEAZ to supply: …]" placeholder on the website.
 */
export type FeeTable = { fees: Record<string, { usd: string; zig: string }>; note: string }

export async function getMembershipCategories(): Promise<{ categories: MembershipCategory[]; note: string }> {
  if (!supabaseConfigured()) return { categories, note: "" }
  const { data } = await publicClient().from("settings").select("value").eq("key", "membership_fees").maybeSingle()
  const saved = (data?.value ?? { fees: {}, note: "" }) as Partial<FeeTable>
  return {
    categories: categories.map((c) => {
      const f = saved.fees?.[c.key]
      return { ...c, feeUsd: f?.usd?.trim() || c.feeUsd, feeZig: f?.zig?.trim() || c.feeZig }
    }),
    note: saved.note?.trim() ?? "",
  }
}
