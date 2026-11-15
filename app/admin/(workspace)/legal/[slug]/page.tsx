import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { LegalEditor } from "@/components/admin/legal-editor"

export const metadata: Metadata = { title: "Legal page" }

export default async function LegalEditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!["privacy", "terms", "cookies"].includes(slug)) notFound()
  const staff = await requireStaff()
  const supabase = await staffClient()
  const { data } = await supabase.from("legal_pages").select("*").eq("slug", slug).maybeSingle()
  if (!data) notFound()
  return (
    <LegalEditor
      slug={slug}
      canEdit={staff.role === "admin"}
      initial={{
        title: data.title,
        intro: data.intro,
        lastUpdated: data.last_updated,
        isDraft: data.is_draft,
        sections: (data.sections ?? []) as { heading: string; body: string }[],
      }}
    />
  )
}
