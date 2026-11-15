import "server-only"
import { readSingle } from "@/lib/content-store"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { leaderSchema, leadershipFileSchema, type Leader } from "./schema"

/**
 * LEADERSHIP — edited in the dashboard (/admin → Leadership). Read from
 * Supabase; without Supabase settings, from content/data/leadership.json.
 * Use only names, bios, photos and quotes CEAZ has approved.
 */
export type { Leader } from "./schema"

type Leadership = {
  president: Leader
  presidentQuote: { text: string; attribution: string }
  executive: Leader[]
  secretariat: Leader[]
}

/** President, the President's quote, the other executive members and the secretariat. */
export async function getLeadership(): Promise<Leadership> {
  if (!supabaseConfigured()) return readSingle("leadership.json", leadershipFileSchema)
  const client = publicClient()
  const [leaders, quote] = await Promise.all([
    client.from("leaders").select("section, name, role, organisation, bio, photo_url, approval_note, position").order("position"),
    client.from("settings").select("value").eq("key", "president_quote").maybeSingle(),
  ])
  if (leaders.error) throw new Error(`Could not load leadership from Supabase: ${leaders.error.message}`)
  if (quote.error) throw new Error(`Could not load the President's quote from Supabase: ${quote.error.message}`)
  const toLeader = (r: (typeof leaders.data)[number]) =>
    leaderSchema.parse({ ...r, photo: r.photo_url, approvalNote: r.approval_note })
  const bySection = (s: string) => leaders.data.filter((r) => r.section === s).map(toLeader)
  return leadershipFileSchema.parse({
    president: bySection("president")[0] ?? { name: "[CEAZ to supply: President]", role: "President", organisation: "-" },
    presidentQuote: quote.data?.value ?? { text: "[CEAZ to supply: quote]", attribution: "President" },
    executive: bySection("executive"),
    secretariat: bySection("secretariat"),
  })
}
