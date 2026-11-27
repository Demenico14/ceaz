import "server-only"
import type { Registration } from "@/lib/schemas/registration"
import type { EventItem } from "@/content/schema"
import { supabaseConfigured } from "@/lib/supabase/env"

/**
 * Event registrations, stored in Supabase (event_registrations) through the
 * register_for_event() database function, which checks the event is open and
 * not full and saves in one step (migration 20261127000030).
 *
 * Written with the server-only service role key: the table has no public
 * insert rule, so nobody can skip the form's spam and rate-limit checks.
 *
 * Data protection: registrations hold personal data (name, email, phone).
 * Only signed-in staff can read them. Keep them only as long as the privacy
 * notice says; admins can delete an event's registrations in the dashboard.
 */

export type RegisterResult =
  | { ok: true; id: string; reference: string; placesLeft: number | null; waitlisted: boolean }
  | { ok: false; reason: "not_found" | "not_open" | "closed" | "full" | "duplicate" | "unavailable"; placesLeft?: number }

function newReference() {
  const rand = Math.floor(Math.random() * 36 ** 3)
    .toString(36)
    .toUpperCase()
    .padStart(3, "0")
  return `CEAZ-E-${Date.now().toString(36).toUpperCase().slice(-5)}${rand}`
}

/** Whether the website can take registrations at all (database and server key present). */
export function registrationsConnected() {
  return supabaseConfigured() && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
}

export async function registerForEvent(r: Registration): Promise<RegisterResult> {
  if (!registrationsConnected()) return { ok: false, reason: "unavailable" }
  const { serviceClient } = await import("@/lib/supabase/service")
  const db = serviceClient()
  const { data: ev, error: e1 } = await db.from("events").select("id").eq("slug", r.event).maybeSingle()
  if (e1 || !ev) return { ok: false, reason: e1 ? "unavailable" : "not_found" }
  const { data, error } = await db.rpc("register_for_event", {
    p_event: ev.id,
    p_reference: newReference(),
    p_name: r.name,
    p_organisation: r.organisation,
    p_job_title: r.jobTitle ?? "",
    p_email: r.email.toLowerCase(),
    p_phone: r.phone,
    p_attendees: r.attendees,
    p_member: r.member,
    p_needs: r.needs ?? "",
    p_consent_updates: Boolean(r.consentUpdates),
  })
  if (error) {
    // Two forms for the same email at the same moment: the unique index catches the second.
    if (error.code === "23505") return { ok: false, reason: "duplicate" }
    console.error("[registration] could not register:", error.message)
    return { ok: false, reason: "unavailable" }
  }
  const res = data as { ok: boolean; reason?: string; id?: string; reference?: string; places_left?: number | null; waitlisted?: boolean }
  if (!res.ok) return { ok: false, reason: (res.reason ?? "unavailable") as Exclude<RegisterResult, { ok: true }>["reason"], placesLeft: res.places_left ?? undefined }
  // Each person attending gets a row (migration 032). If that fails, undo the registration so
  // nobody is booked without names; the visitor is asked to try again.
  const rows = r.people.map((person, i) => ({
    registration_id: res.id!,
    position: i + 1,
    name: person.name,
    job_title: person.jobTitle ?? null,
    email: person.email ?? null,
    is_booker: !r.notAttending && i === 0,
  }))
  const { error: e2 } = await db.from("event_attendees").insert(rows)
  // Before migration 032 there is no attendees table: keep the registration (names are in the emails).
  const tableMissing = e2 && (e2.code === "42P01" || e2.code === "PGRST205" || /event_attendees/.test(e2.message) && /not find|does not exist/i.test(e2.message))
  if (e2 && !tableMissing) {
    console.error("[registration] could not save attendees:", e2.message)
    await db.from("event_registrations").delete().eq("id", res.id!)
    return { ok: false, reason: "unavailable" }
  }
  return { ok: true, id: res.id!, reference: res.reference!, placesLeft: res.places_left ?? null, waitlisted: Boolean(res.waitlisted) }
}

/**
 * Whether an event's form is open, for the event page: open, waitlist (full:
 * the form joins the waiting list), closed (date passed or past the closing
 * day) or unavailable; with places left when there's a limit.
 */
export async function registrationState(
  event: EventItem,
  today: string,
): Promise<{ state: "open" | "waitlist" | "closed" | "unavailable"; placesLeft: number | null }> {
  if ((event.date && event.date < today) || (event.registrationCloses && event.registrationCloses < today)) {
    return { state: "closed", placesLeft: null }
  }
  if (!registrationsConnected()) return { state: process.env.NODE_ENV === "production" ? "unavailable" : "open", placesLeft: null }
  if (!event.capacity) return { state: "open", placesLeft: null }
  try {
    const { serviceClient } = await import("@/lib/supabase/service")
    const db = serviceClient()
    const { data: ev } = await db.from("events").select("id").eq("slug", event.slug).maybeSingle()
    if (!ev) return { state: "unavailable", placesLeft: null }
    const { data: taken, error } = await db.rpc("event_places_taken", { p_event: ev.id })
    if (error) return { state: "open", placesLeft: null }
    const left = Math.max(0, event.capacity - Number(taken ?? 0))
    return { state: left > 0 ? "open" : "waitlist", placesLeft: left }
  } catch {
    return { state: "open", placesLeft: null }
  }
}
