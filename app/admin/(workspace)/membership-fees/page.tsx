import type { Metadata } from "next"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { photos } from "@/content/images"
import { shortDate } from "@/components/admin/ui"
import { FeesEditor, type CategoryDraft } from "@/components/admin/fees-editor"

export const metadata: Metadata = { title: "Membership fees" }

/** Membership categories and their annual fees, as shown on the website's Membership page. */
export default async function MembershipFeesPage() {
  const staff = await requireStaff()
  const supabase = await staffClient()
  const [{ data: rows }, { data: settings }] = await Promise.all([
    supabase.from("membership_categories").select("id, name, who, examples, fee_usd, fee_zig, photo, updated_at, updated_by").order("position").order("name"),
    supabase.from("settings").select("value").eq("key", "membership_fees").maybeSingle(),
  ])
  const latest = [...(rows ?? [])].sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0]
  let by: string | null = null
  if (latest?.updated_by) {
    const { data: who } = await supabase.from("profiles").select("full_name").eq("id", latest.updated_by).maybeSingle()
    by = who?.full_name || null
  }
  // Short names for the picker; the full description stays as the photo's alt text.
  const names: Record<string, string> = {
    heroChef: "Chef at a flaming pan",
    kitchenTeam: "Kitchen team",
    barista: "Barista at the counter",
    cafeOwner: "Café owner",
    hrDocuments: "Paperwork and HR",
    teamDiscussion: "Team meeting",
    housekeeping: "Housekeeping",
    waiter: "Waiter serving",
    waitress: "Waitress serving",
    professionals: "Hospitality professionals",
  }
  const sitePhotos = Object.entries(photos).map(([key, p]) => ({ key, src: p.src, label: names[key] ?? p.alt.slice(0, 40) }))
  const initial: CategoryDraft[] = (rows ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    who: r.who,
    examples: r.examples ?? [],
    fee_usd: r.fee_usd,
    fee_zig: r.fee_zig,
    photo: r.photo,
  }))
  return (
    <FeesEditor
      canEdit={staff.role === "admin"}
      initial={initial}
      note={String((settings?.value as { note?: string } | null)?.note ?? "")}
      sitePhotos={sitePhotos}
      lastSaved={latest ? `Last changed ${shortDate(latest.updated_at, { relative: true })}${by ? ` by ${by}` : ""}.` : "No categories yet."}
    />
  )
}
