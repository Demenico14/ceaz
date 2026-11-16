import type { Metadata } from "next"
import { requireStaff } from "@/lib/admin/session"
import { loadSetting } from "@/lib/admin/load-setting"
import { ConditionsEditor } from "@/components/admin/site-settings-editors"

export const metadata: Metadata = { title: "Conditions summary" }

/** Admins edit; editors can read. */
export default async function Page() {
  const staff = await requireStaff()
  return <ConditionsEditor initial={await loadSetting("conditions")} canEdit={staff.role === "admin"} />
}
