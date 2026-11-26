import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { LeaderEditor } from "@/components/admin/leader-editor"
import { similarNames } from "@/lib/admin/names"

export const metadata: Metadata = { title: "Leadership" }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function LeaderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ section?: string }>
}) {
  const { id } = await params
  const { section } = await searchParams
  const staff = await requireStaff()
  const supabase = await staffClient()
  const { data: rows } = await supabase.from("leadership_sections").select("key, title, position").order("position").order("key")
  const sections = [...(rows ?? [])].sort((a, b) => Number(b.key === "president") - Number(a.key === "president"))
  if (id === "new") {
    const s = sections.find((x) => x.key === section)?.key ?? sections.find((x) => x.key !== "president")?.key ?? "executive"
    return (
      <LeaderEditor
        id={null}
        sections={sections}
        canDelete={false}
        initial={{ section: s, name: "", role: s === "president" ? "President" : "", organisation: "", bio: [], photo_url: "", approval_note: "", position: 99 }}
      />
    )
  }
  if (!UUID.test(id)) notFound()
  const { data } = await supabase.from("leaders").select("*").eq("id", id).maybeSingle()
  if (!data) notFound()
  // Other entries, for linking the same person across sections. person_id is absent until migration 029 runs.
  const { data: everyone } = await supabase.from("leaders").select("*").neq("id", id).order("name")
  const title = (key: string) => sections.find((s) => s.key === key)?.title ?? key
  const others = (everyone ?? []).map((r) => ({
    id: r.id as string,
    name: r.name as string,
    role: r.role as string,
    section: title(r.section),
    linked: Boolean(data.person_id) && r.person_id === data.person_id,
    similar: similarNames(data.name, r.name),
  }))
  return (
    <LeaderEditor
      id={id}
      links={{ supported: "person_id" in data, others }}
      sections={sections}
      canDelete={staff.isAdmin}
      initial={{
        section: data.section,
        name: data.name,
        role: data.role,
        organisation: data.organisation,
        bio: data.bio ?? [],
        photo_url: data.photo_url ?? "",
        approval_note: data.approval_note ?? "",
        position: data.position,
      }}
    />
  )
}
