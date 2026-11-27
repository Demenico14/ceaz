"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { getStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import type { ActionResult } from "./actions"

/** Event registrations in the dashboard: mark attended or cancelled, and clear an event's list. */

const statusSchema = z.enum(["registered", "waitlisted", "attended", "cancelled"])

export async function setRegistrationStatus(id: string, status: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return { ok: false, error: "Your session has ended. Sign in again." }
  const s = statusSchema.safeParse(status)
  if (!s.success || !z.uuid().safeParse(id).success) return { ok: false, error: "Unknown registration or status." }
  const supabase = await staffClient()
  const { data, error } = await supabase.from("event_registrations").update({ status: s.data }).eq("id", id).select("event_id").maybeSingle()
  if (error) return { ok: false, error: "Couldn't update it. Please try again." }
  if (!data) return { ok: false, error: "That registration no longer exists. Reload the page." }
  // A cancellation frees places on the event page.
  const { data: ev } = await supabase.from("events").select("slug").eq("id", data.event_id).maybeSingle()
  if (ev) revalidatePath(`/events/${ev.slug}`)
  revalidatePath("/admin/events", "layout")
  return {
    ok: true,
    message:
      s.data === "cancelled"
        ? "Marked as cancelled. Their places are free again."
        : s.data === "registered"
          ? "Given a place. Let them know it's confirmed."
          : "Updated.",
  }
}

/** Deletes every registration for one event (personal data no longer needed). Admins only. */
export async function deleteEventRegistrations(eventId: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return { ok: false, error: "Your session has ended. Sign in again." }
  if (!staff.isAdmin) return { ok: false, error: "Only admins can delete registrations. Ask an admin." }
  if (!z.uuid().safeParse(eventId).success) return { ok: false, error: "Unknown event." }
  const supabase = await staffClient()
  const { data, error } = await supabase.from("event_registrations").delete().eq("event_id", eventId).select("id")
  if (error) return { ok: false, error: "Couldn't delete them. Please try again." }
  const { data: ev } = await supabase.from("events").select("slug").eq("id", eventId).maybeSingle()
  if (ev) revalidatePath(`/events/${ev.slug}`)
  revalidatePath("/admin/events", "layout")
  const n = data?.length ?? 0
  return { ok: true, message: n === 1 ? "1 registration deleted." : `${n} registrations deleted.` }
}
