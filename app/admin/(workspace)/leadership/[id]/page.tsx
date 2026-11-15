import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { LeaderEditor } from "@/components/admin/leader-editor"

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
  if (id === "new") {
    const s = section === "president" || section === "secretariat" ? section : "executive"
    return (
      <LeaderEditor
        id={null}
        canDelete={false}
        initial={{ section: s, name: "", role: s === "president" ? "President" : "", organisation: "", bio: [], photo_url: "", approval_note: "", position: 99 }}
      />
    )
  }
  if (!UUID.test(id)) notFound()
  const supabase = await staffClient()
  const { data } = await supabase.from("leaders").select("*").eq("id", id).maybeSingle()
  if (!data) notFound()
  return (
    <LeaderEditor
      id={id}
      canDelete={staff.role === "admin"}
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
