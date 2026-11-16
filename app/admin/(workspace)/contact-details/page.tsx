import type { Metadata } from "next"
import { requireStaff } from "@/lib/admin/session"
import { loadSetting } from "@/lib/admin/load-setting"
import { ContactEditor } from "@/components/admin/site-settings-editors"

export const metadata: Metadata = { title: "Contact details" }

/** Admins edit; editors can read. */
export default async function Page() {
  const staff = await requireStaff()
  return <ContactEditor initial={await loadSetting("contact")} canEdit={staff.role === "admin"} />
}
