import "server-only"
import { readCollection } from "@/lib/content-store"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { eventSchema, type EventItem } from "./schema"

/**
 * EVENTS AND TRAINING — edited in the dashboard (/admin → Events). Read from
 * Supabase (published only); without Supabase settings, from content/data/events/.
 * Leave the date empty and fill in "Date not fixed yet" until it is.
 * Events marked "Sample" are layout examples: they stay in the dashboard but
 * are never shown on the public site. Untick "Sample" to publish one.
 * Each event may have a promo photo: `image_url`, `image_caption` and
 * `image_credit` in Supabase; `image`, `imageCaption`, `imageCredit` in JSON.
 */
export { eventTypes, type EventItem } from "./schema"

async function load(): Promise<EventItem[]> {
  if (!supabaseConfigured()) return readCollection("events", eventSchema).filter((e) => !e.isSample)
  const { data, error } = await publicClient()
    .from("events")
    .select("slug, title, type, date, date_label, time, location, excerpt, body, registration_url, is_sample, image_url, image_caption, image_credit")
    .eq("status", "published")
    .eq("is_sample", false)
  if (error) throw new Error(`Could not load events from Supabase: ${error.message}`)
  return data.map((r) => ({
    ...eventSchema.parse({
      ...r,
      dateLabel: r.date_label,
      registrationUrl: r.registration_url,
      isSample: r.is_sample,
      image: r.image_url,
      imageCaption: r.image_caption,
      imageCredit: r.image_credit,
    }),
    slug: r.slug,
  }))
}

/** Published events, soonest first; events without a date go last. */
export async function getEvents(): Promise<EventItem[]> {
  return (await load()).sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999"))
}

/** Today in Harare, as an ISO date. */
export function todayInHarare() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Harare" })
}

/** Upcoming (today, later, or date not set yet; soonest first) and past (most recent first). */
export async function getEventsByTime() {
  const all = await getEvents()
  const today = todayInHarare()
  return {
    upcoming: all.filter((e) => !e.date || e.date >= today),
    past: all.filter((e) => e.date && e.date < today).reverse(),
  }
}

export async function getEvent(slug: string) {
  return (await getEvents()).find((e) => e.slug === slug)
}
