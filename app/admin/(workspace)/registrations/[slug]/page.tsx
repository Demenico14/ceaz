import { notFound, redirect } from "next/navigation"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"

/**
 * Registrations now live on each event's Registrations tab. This keeps older
 * links working, such as those in "New registration" alert emails.
 */
export default async function OldEventRegistrationsPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireStaff()
  const { slug } = await params
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) notFound()
  const supabase = await staffClient()
  const { data: ev } = await supabase.from("events").select("id").eq("slug", slug).maybeSingle()
  if (!ev) notFound()
  redirect(`/admin/events/${ev.id}?tab=registrations`)
}
