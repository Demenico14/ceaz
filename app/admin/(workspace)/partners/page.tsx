import type { Metadata } from "next"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { shortDate } from "@/components/admin/ui"
import { PartnersEditor, type PartnerDraft } from "@/components/admin/partners-editor"

export const metadata: Metadata = { title: "Partners" }

/** The partners shown in "Working with" on the home page and on the Partners page. */
export default async function PartnersPage() {
  const staff = await requireStaff()
  const supabase = await staffClient()
  const { data: rows } = await supabase
    .from("partners")
    .select("id, name, short_name, relationship, url, profile_url, logo, logo_permission, updated_at, updated_by")
    .order("position")
    .order("name")
  const latest = [...(rows ?? [])].sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0]
  let by: string | null = null
  if (latest?.updated_by) {
    const { data: who } = await supabase.from("profiles").select("full_name").eq("id", latest.updated_by).maybeSingle()
    by = who?.full_name || null
  }
  const initial: PartnerDraft[] = (rows ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    short_name: r.short_name,
    relationship: r.relationship,
    url: r.url ?? "",
    profile_url: r.profile_url ?? "",
    logo: r.logo,
    logo_permission: r.logo_permission,
  }))
  return (
    <PartnersEditor
      canEdit={staff.isAdmin}
      initial={initial}
      lastSaved={latest ? `Last changed ${shortDate(latest.updated_at, { relative: true })}${by ? ` by ${by}` : ""}.` : "No partners yet."}
    />
  )
}
