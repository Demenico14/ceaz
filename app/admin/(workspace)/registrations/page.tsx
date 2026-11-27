import { redirect } from "next/navigation"

/** Registrations now live on each event (Events → an event → Registrations). Old links land on Events. */
export default function RegistrationsPage() {
  redirect("/admin/events")
}
