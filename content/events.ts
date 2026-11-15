import "server-only"
import { readCollection } from "@/lib/content-store"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { eventSchema, type EventItem } from "./schema"

/**
 * EVENTS AND TRAINING — edited in the dashboard (/admin → Events). Read from
 * Supabase (published only); without Supabase settings, from content/data/events/.
 * Leave the date empty and fill in "Date to show" while the date is not set.
 */
export { eventTypes, type EventItem } from "./schema"

async function load(): Promise<EventItem[]> {
  if (!supabaseConfigured()) return readCollection("events", eventSchema)
  const { data, error } = await publicClient()
    .from("events")
    .select("slug, title, type, date, date_label, time, location, excerpt, body, registration_url, is_sample")
    .eq("status", "published")
  if (error) throw new Error(`Could not load events from Supabase: ${error.message}`)
  return data.map((r) => ({
    ...eventSchema.parse({
      ...r,
      dateLabel: r.date_label,
      registrationUrl: r.registration_url,
      isSample: r.is_sample,
    }),
    slug: r.slug,
  }))
}

/** Published events, soonest first; events without a date go last. */
export async function getEvents(): Promise<EventItem[]> {
  return (await load()).sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999"))
}

export async function getEvent(slug: string) {
  return (await getEvents()).find((e) => e.slug === slug)
}
