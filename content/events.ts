import "server-only"
import { keepValid } from "@/lib/content-guard"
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
export { eventTypes, registrationModeOf, type EventItem } from "./schema"

async function load(): Promise<EventItem[]> {
  if (!supabaseConfigured()) return readCollection("events", eventSchema).filter((e) => !e.isSample)
  const { data, error } = await publicClient()
    .from("events")
    // "*": the registration settings (migration 030) come back once they exist; nothing breaks before.
    .select("*")
    .eq("status", "published")
    .eq("is_sample", false)
  if (error) throw new Error(`Could not load events from Supabase: ${error.message}`)
  return keepValid("/events", data, (r) => `Event "${r.title || r.slug}"`, (r) => ({
    ...eventSchema.parse({
      ...r,
      dateLabel: r.date_label,
      registrationUrl: r.registration_url,
      registrationMode: r.registration_mode ?? null,
      capacity: r.capacity ?? null,
      registrationCloses: r.registration_closes ?? null,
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
