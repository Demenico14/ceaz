import type { Metadata } from "next"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { FaqEditor, type FaqGroupDraft } from "@/components/admin/faq-editor"

export const metadata: Metadata = { title: "FAQs" }

export default async function FaqsAdminPage() {
  const staff = await requireStaff()
  const supabase = await staffClient()
  const { data } = await supabase
    .from("faq_groups")
    .select("id, title, position, faq_items (id, question, answer, links, position)")
    .order("position")
  const groups: FaqGroupDraft[] = (data ?? []).map((g) => ({
    id: g.id,
    title: g.title,
    items: [...(g.faq_items ?? [])]
      .sort((a, b) => a.position - b.position)
      .map((i) => ({ id: i.id, question: i.question, answer: i.answer, links: (i.links ?? []) as { label: string; href: string }[] })),
  }))
  // Keyed by content, so saving (which refreshes this page) reloads the editor with new ids.
  return <FaqEditor key={JSON.stringify(groups.map((g) => [g.id, g.items.map((i) => i.id)]))} initial={groups} isAdmin={staff.role === "admin"} />
}
