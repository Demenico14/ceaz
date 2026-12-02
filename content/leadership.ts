import "server-only"
import { keepValid, reportBadEntry } from "@/lib/content-guard"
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

/** A group of people under one heading (Executive committee, Secretariat, or one CEAZ added). */
export type LeadershipGroup = { key: string; title: string; people: Leader[] }

type Leadership = {
  /** Heading of the President's section (the website shows the President's name; this names the section). */
  presidentTitle: string
  president: Leader
  presidentQuote: { text: string; attribution: string }
  /** Every other section in page order, empty ones left out. */
  groups: LeadershipGroup[]
}

/** The President, their quote, then each section with people in it, in the order set in the dashboard. */
export async function getLeadership(): Promise<Leadership> {
  if (!supabaseConfigured()) {
    const file = await readSingle("leadership.json", leadershipFileSchema)
    return {
      presidentTitle: "President",
      president: file.president,
      presidentQuote: file.presidentQuote,
      groups: [
        { key: "executive", title: "Executive committee", people: file.executive },
        { key: "secretariat", title: "Secretariat", people: file.secretariat },
      ].filter((g) => g.people.length > 0),
    }
  }
  const client = publicClient()
  const [leaders, quote, sections] = await Promise.all([
    client.from("leaders").select("section, name, role, organisation, bio, photo_url, approval_note, position").order("position").order("name"),
    client.from("settings").select("value").eq("key", "president_quote").maybeSingle(),
    client.from("leadership_sections").select("key, title, position").order("position").order("key"),
  ])
  if (leaders.error) throw new Error(`Could not load leadership from Supabase: ${leaders.error.message}`)
  if (quote.error) throw new Error(`Could not load the President's quote from Supabase: ${quote.error.message}`)
  if (sections.error) throw new Error(`Could not load leadership sections from Supabase: ${sections.error.message}`)
  // A photo from anywhere but our own storage or images would break the page: show initials instead.
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? ""
  const safePhoto = (url: string | null) =>
    url && ((supabase && url.startsWith(`${supabase}/storage/v1/object/public/images/`)) || /^\/images\/[\w./-]+$/.test(url)) ? url : null
  const toLeader = (r: (typeof leaders.data)[number]) =>
    leaderSchema.parse({ ...r, photo: safePhoto(r.photo_url), approvalNote: r.approval_note })
  const bySection = (s: string) =>
    keepValid("/about/leadership", leaders.data.filter((r) => r.section === s), (r) => `Leadership entry "${r.name || "(no name)"}"`, toLeader)
  const president = bySection("president")[0] ?? leaderSchema.parse({ name: "[CEAZ to supply: President]", role: "President", organisation: "-" })
  const quoteSchema = leadershipFileSchema.shape.presidentQuote
  const placeholderQuote = { text: "[CEAZ to supply: quote]", attribution: "President" }
  const parsedQuote = quoteSchema.safeParse(quote.data?.value ?? placeholderQuote)
  if (!parsedQuote.success) reportBadEntry("/about/leadership", "The President's quote", parsedQuote.error)
  const presidentQuote = parsedQuote.success ? parsedQuote.data : quoteSchema.parse(placeholderQuote)
  return {
    presidentTitle: sections.data.find((s) => s.key === "president")?.title ?? "President",
    president,
    presidentQuote,
    groups: sections.data
      .filter((s) => s.key !== "president")
      .map((s) => ({ key: s.key, title: s.title, people: bySection(s.key) }))
      .filter((g) => g.people.length > 0),
  }
}
