import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { collections, isCollectionKey } from "@/lib/admin/collections"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { EntryEditor } from "@/components/admin/entry-editor"
import { EventTabs } from "@/components/admin/event-tabs"
import { EventRegistrations } from "@/components/admin/event-registrations"
import { WorkspaceHeader, shortDate } from "@/components/admin/ui"
import { CaretRight } from "@/components/admin/icons"
import Link from "next/link"

type Props = { params: Promise<{ collection: string; id: string }>; searchParams: Promise<{ tab?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collection, id } = await params
  if (!isCollectionKey(collection)) return { title: "Not found" }
  return { title: id === "new" ? `New ${collections[collection].singular}` : collections[collection].label }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * One entry, opened as a document. "new" starts a blank draft. An event also
 * has a Registrations tab (?tab=registrations): who's coming, the waiting list.
 */
export default async function EntryPage({ params, searchParams }: Props) {
  const { collection, id } = await params
  const { tab } = await searchParams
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

  // Events: Details / Registrations tabs, with the numbers on the Registrations tab.
  if (c.key === "events" && entry) {
    const supabase = await staffClient()
    const { data: regs } = await supabase.from("event_registrations").select("attendees, status").eq("event_id", id)
    const sum = (st: string[]) => (regs ?? []).filter((r) => st.includes(r.status)).reduce((n, r) => n + r.attendees, 0)
    const coming = sum(["registered", "attended"])
    const waiting = sum(["waitlisted"])
    const ev = entry as { id: string; slug: string; title: string; date: string | null; time: string | null; location: string }
    if (tab === "registrations") {
      return (
        <>
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-sm text-ws-muted">
            <Link href="/admin/events" className="rounded px-1 hover:bg-ws-hover hover:text-ws-ink">
              Events
            </Link>
            <CaretRight className="h-3.5 w-3.5" aria-hidden />
            <span className="truncate text-ws-ink" aria-current="page">
              {ev.title}
            </span>
          </nav>
          <WorkspaceHeader
            title={ev.title}
            description={`${ev.date ? shortDate(ev.date) : "Date not fixed"}${ev.time ? `, ${ev.time}` : ""} · ${ev.location}`}
          />
          <EventTabs id={ev.id} current="registrations" coming={coming} waiting={waiting} />
          <EventRegistrations ev={entry as Parameters<typeof EventRegistrations>[0]["ev"]} isAdmin={staff.isAdmin} />
        </>
      )
    }
    return (
      <>
        <EventTabs id={ev.id} current="details" coming={coming} waiting={waiting} />
        <EntryEditor
          collectionKey={c.key}
          initial={entry}
          editedBy={editedBy}
          isAdmin={staff.isAdmin}
          requestedBy={requestedBy}
        />
      </>
    )
  }

  return (
    <EntryEditor
      collectionKey={c.key}
      initial={entry}
      editedBy={editedBy}
      isAdmin={staff.isAdmin}
      requestedBy={requestedBy}
    />
  )
}
