import type { Metadata } from "next"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { categories } from "@/content/membership"
import { shortDate } from "@/components/admin/ui"
import { FeesEditor } from "@/components/admin/fees-editor"

export const metadata: Metadata = { title: "Membership fees" }

/** The annual fees shown on the website's Membership page, per category. */
export default async function MembershipFeesPage() {
  const staff = await requireStaff()
  const supabase = await staffClient()
  const { data } = await supabase.from("settings").select("value, updated_at, updated_by").eq("key", "membership_fees").maybeSingle()
  const saved = (data?.value ?? {}) as { fees?: Record<string, { usd?: string; zig?: string }>; note?: string }
  let by: string | null = null
  if (data?.updated_by) {
    const { data: who } = await supabase.from("profiles").select("full_name").eq("id", data.updated_by).maybeSingle()
    by = who?.full_name || null
  }
  return (
    <>
      <FeesEditor
        canEdit={staff.role === "admin"}
        categories={categories.map((c) => ({ key: c.key, name: c.name, who: c.who }))}
        initial={{
          fees: Object.fromEntries(categories.map((c) => [c.key, { usd: saved.fees?.[c.key]?.usd ?? "", zig: saved.fees?.[c.key]?.zig ?? "" }])),
          note: saved.note ?? "",
        }}
        lastSaved={data?.updated_at ? `Last changed ${shortDate(data.updated_at, { relative: true })}${by ? ` by ${by}` : ""}.` : "Not set yet."}
      />
    </>
  )
}
