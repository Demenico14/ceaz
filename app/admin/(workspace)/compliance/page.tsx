import type { Metadata } from "next"
import { requireStaff } from "@/lib/admin/session"
import { loadSetting } from "@/lib/admin/load-setting"
import { ComplianceEditor } from "@/components/admin/site-settings-editors"

export const metadata: Metadata = { title: "Compliance hub" }

/** Admins edit; editors can read. */
export default async function Page() {
  const staff = await requireStaff()
  return <ComplianceEditor initial={await loadSetting("compliance")} canEdit={staff.role === "admin"} />
}
