import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { collections, isCollectionKey } from "@/lib/admin/collections"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { EntryEditor } from "@/components/admin/entry-editor"

type Props = { params: Promise<{ collection: string; id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collection, id } = await params
  if (!isCollectionKey(collection)) return { title: "Not found" }
  return { title: id === "new" ? `New ${collections[collection].singular}` : collections[collection].label }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** One entry, opened as a document. "new" starts a blank draft. */
export default async function EntryPage({ params }: Props) {
  const { collection, id } = await params
  if (!isCollectionKey(collection)) notFound()
  const staff = await requireStaff()
  const c = collections[collection]

  let entry: Record<string, unknown> | null = null
  let editedBy: string | null = null
  let requestedBy: string | null = null
  if (id !== "new") {
    if (!UUID.test(id)) notFound()
    const supabase = await staffClient()
    const { data } = await supabase.from(c.table).select("*").eq("id", id).maybeSingle()
    if (!data) notFound()
    entry = data
    if (data.updated_by) {
      const { data: who } = await supabase.from("profiles").select("full_name").eq("id", data.updated_by).maybeSingle()
      editedBy = who?.full_name || null
    }
    if (data.review_requested_by) {
      const { data: who } = await supabase.from("profiles").select("full_name").eq("id", data.review_requested_by).maybeSingle()
      requestedBy = who?.full_name || "An editor"
    }
  }

  return (
    <EntryEditor
      collectionKey={c.key}
      initial={entry}
      editedBy={editedBy}
      isAdmin={staff.role === "admin"}
      requestedBy={requestedBy}
    />
  )
}
