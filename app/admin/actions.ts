"use server"

import { revalidatePath, updateTag } from "next/cache"
import { z } from "zod"
import type { SupabaseClient } from "@supabase/supabase-js"
import { bodyFileUrls } from "@/lib/media-embed"
import { getStaff, hasFreshCode, type Staff } from "@/lib/admin/session"
import { collections, isCollectionKey } from "@/lib/admin/collections"
import { entrySchemas, fieldErrors, slugify } from "@/lib/admin/validation"
import { staffClient } from "@/lib/supabase/server"
import { CONTENT_TAG } from "@/lib/supabase/env"

/**
 * Dashboard actions. Each one checks who is signed in, validates the input,
 * and writes as that person, so Row Level Security applies too. After any
 * change the public site's cached pages are expired, so the change shows on
 * the next visit.
 */

export type ActionResult =
  | { ok: true; id?: string; slug?: string; message?: string }
  | { ok: false; error: string; fields?: Record<string, string>; reauth?: true }

/**
 * Sensitive actions (people and access, deleting personal data, contact
 * details, legal pages, wages going live, deleting files) need the
 * authenticator code from the last few minutes. The dashboard then asks for
 * it once and retries.
 */
const NEEDS_CODE: ActionResult = {
  ok: false,
  reauth: true,
  error: "For your protection, enter the code from your authenticator app to confirm it's you.",
}
const sensitive = (staff: Staff) => !hasFreshCode(staff)

const NOT_SIGNED_IN: ActionResult = {
  ok: false,
  error: "Your session has ended, or needs your authenticator code. Sign in again, then retry.",
}
const ADMINS_ONLY: ActionResult = { ok: false, error: "Only admins can do this. Ask an admin." }

/** Expire every cached public page that could show content. */
async function refreshSite() {
  updateTag(CONTENT_TAG)
  revalidatePath("/", "layout")
}

/** Database errors in words staff can act on. */
function explain(error: { code?: string; message: string }): string {
  if (error.code === "23505") {
    if (error.message.includes("slug")) return "Another entry already uses this web address. Change it and save again."
    if (error.message.includes("one_main_agreement"))
      return "Another document is already the current main agreement. Untick it there first."
    if (error.message.includes("one_current")) return "Another schedule is already current. Archive it first."
    return "This would create a duplicate. Change it and save again."
  }
  if (error.code === "P0001" && error.message.includes("at least one super admin"))
    return "The dashboard must always have at least one super admin with access. Make someone else a super admin first."
  if (error.code === "P0001" && error.message.includes("at least one admin"))
    return "The dashboard must always have at least one admin with access. Make someone else an admin first."
  if (error.code === "42501") return "You don't have permission to do this. Ask an admin."
  if (error.code === "23514" && error.message.includes("current_needs_checker"))
    return "A current wage schedule must name who checked the figures."
  return `Could not save: ${error.message}`
}

/* ------------------------------------------------------------ news, events, CBA library */

export async function saveEntry(
  key: string,
  id: string | null,
  values: Record<string, unknown>,
  intent: "save" | "publish" | "unpublish" = "save",
): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!isCollectionKey(key)) return { ok: false, error: "Unknown content type." }

  const input = { ...values }
  if (!input.slug && typeof input.title === "string") input.slug = slugify(input.title)
  const parsed = entrySchemas[key].safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: "Some fields need attention.", fields: fieldErrors(parsed.error) }
  }

  const row: Record<string, unknown> = { ...parsed.data }
  if (intent === "publish") row.status = "published"
  if (intent === "unpublish") row.status = "draft"

  const supabase = await staffClient()
  const table = collections[key].table
  // Editors write drafts; publishing and changing what's live is for admins (the database enforces it too).
  if (!staff.isAdmin) {
    if (intent !== "save") return { ok: false, error: "Only admins can publish or unpublish. Use Ask to publish and an admin will review it." }
    if (id) {
      const { data: current } = await supabase.from(table).select("status").eq("id", id).maybeSingle()
      if (current?.status === "published") {
        return { ok: false, error: "This is live on the website, so only an admin can change it. Ask an admin to make the change." }
      }
    }
  }
  // Files on this entry before the save, so any removed or replaced can be deleted after it.
  // Photos and clips inside the body count too.
  const bodyName = collections[key].bodyField?.name
  const fileFields = collections[key].fields.filter((f) => f.kind === "file").map((f) => f.name)
  const watched = [...fileFields, ...(bodyName ? [bodyName] : [])]
  const before = id && watched.length ? (((await supabase.from(table).select(watched.join(", ")).eq("id", id).maybeSingle()).data ?? {}) as unknown as Record<string, string | null>) : {}
  const write = (r: Record<string, unknown>) =>
    id ? supabase.from(table).update(r).eq("id", id).select("id, slug").single() : supabase.from(table).insert(r).select("id, slug").single()
  let { data, error } = await write(row)
  // Registration settings need migration 20261127000030. Until it runs, save everything else.
  let pendingMigration = false
  if (error && key === "events" && /registration_mode|capacity|registration_closes/.test(error.message)) {
    const { registration_mode: _m, capacity: _c, registration_closes: _r, ...rest } = row
    void _m
    void _c
    void _r
    ;({ data, error } = await write(rest))
    pendingMigration = !error
  }
  if (error) return { ok: false, error: explain(error), fields: error.message.includes("slug") ? { slug: explain(error) } : undefined }
  if (!data) return { ok: false, error: "Couldn't save. Please try again." }

  const { deleteUnusedFiles } = await import("@/lib/admin/media")
  const stillInBody = new Set(bodyName ? bodyFileUrls(row[bodyName] as string) : [])
  await deleteUnusedFiles([
    ...fileFields.filter((f) => before[f] && before[f] !== row[f]).map((f) => before[f]),
    ...(bodyName ? bodyFileUrls(before[bodyName]).filter((u) => !stillInBody.has(u)) : []),
  ])
  await refreshSite()
  const message =
    (intent === "publish" ? "Published. It's on the site now." : intent === "unpublish" ? "Moved back to draft. It's off the site." : "Saved.") +
    (pendingMigration ? " The registration settings weren't saved yet: they need a one-off database update (migration 20261127000030). Ask the developer." : "")
  return { ok: true, id: data.id, slug: data.slug, message }
}

/** An editor asks an admin to publish a draft (it shows on admins' Home and in the list as "Ready to publish"). */
export async function requestPublish(key: string, id: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!isCollectionKey(key)) return { ok: false, error: "Unknown content type." }
  const supabase = await staffClient()
  const { data, error } = await supabase
    .from(collections[key].table)
    .update({ review_requested_at: new Date().toISOString(), review_requested_by: staff.id })
    .eq("id", id)
    .eq("status", "draft")
    .select("id")
    .maybeSingle()
  if (error) return { ok: false, error: explain(error) }
  if (!data) return { ok: false, error: "Only drafts can be sent for publishing. It may already be live." }
  revalidatePath("/admin", "layout")
  return { ok: true, message: "Sent. An admin will check it and publish it. You can keep editing the draft meanwhile." }
}

export async function deleteEntry(key: string, id: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return ADMINS_ONLY
  if (!isCollectionKey(key)) return { ok: false, error: "Unknown content type." }
  const supabase = await staffClient()
  const bodyName = collections[key].bodyField?.name
  const fileFields = collections[key].fields.filter((f) => f.kind === "file").map((f) => f.name)
  const watched = [...fileFields, ...(bodyName ? [bodyName] : [])]
  const old = (((await supabase.from(collections[key].table).select(watched.join(", ")).eq("id", id).maybeSingle()).data ?? {}) as unknown as Record<string, string | null>)
  const files = [...fileFields.map((f) => old[f]), ...(bodyName ? bodyFileUrls(old[bodyName]) : [])]
  const { error, count } = await supabase.from(collections[key].table).delete({ count: "exact" }).eq("id", id)
  if (error) return { ok: false, error: explain(error) }
  if (!count) return { ok: false, error: "Nothing was deleted. It may already be gone." }
  const { deleteUnusedFiles } = await import("@/lib/admin/media")
  await deleteUnusedFiles(files)
  await refreshSite()
  return { ok: true, message: "Deleted." }
}

/* ------------------------------------------------------------ uploads */

const uploadSchema = z.object({
  bucket: z.enum(["documents", "images", "videos"]),
  name: z.string().min(1).max(200),
  type: z.string(),
  size: z.number().positive(),
})

/**
 * A one-time upload address for a PDF or photo. The browser sends the file
 * straight to Supabase Storage, so large PDFs don't pass through this server.
 */
export async function createUpload(
  input: z.input<typeof uploadSchema>,
): Promise<ActionResult & { uploadUrl?: string; publicUrl?: string }> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const parsed = uploadSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "That file can't be uploaded." }
  const { bucket, name, type, size } = parsed.data
  const rules = {
    documents: { types: ["application/pdf"], max: 25 * 1024 * 1024, words: "a PDF under 25 MB" },
    images: { types: ["image/jpeg", "image/png", "image/webp"], max: 8 * 1024 * 1024, words: "a JPEG, PNG or WebP photo under 8 MB" },
    videos: { types: ["video/mp4"], max: 50 * 1024 * 1024, words: "an MP4 video under 50 MB" },
  }[bucket]
  if (!rules.types.includes(type) || size > rules.max) return { ok: false, error: `Choose ${rules.words}.` }

  const ext = bucket === "documents" ? "pdf" : bucket === "videos" ? "mp4" : (type.split("/")[1] ?? "jpg").replace("jpeg", "jpg")
  // Keep the original capitals ("SI 25 of 2022"), but only safe characters in the address.
  const base =
    name
      .replace(/\.[a-z0-9]+$/i, "")
      .normalize("NFKD")
      .replace(/[^A-Za-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "file"
  const path = `${new Date().toISOString().slice(0, 10)}/${base}-${crypto.randomUUID().slice(0, 8)}.${ext}`

  const supabase = await staffClient()
  const { data, error } = await supabase.storage.from(bucket).createSignedUploadUrl(path)
  if (error) return { ok: false, error: `Upload could not start: ${error.message}` }
  const { data: pub } = supabase.storage.from(bucket).getPublicUrl(path)
  return { ok: true, uploadUrl: data.signedUrl, publicUrl: pub.publicUrl }
}

/* ------------------------------------------------------------ sign out */

export async function signOut() {
  const supabase = await staffClient()
  await supabase.auth.signOut()
  const { redirect } = await import("next/navigation")
  redirect("/admin/login")
}

/* ------------------------------------------------------------ legal pages */

const legalInput = z.object({
  title: z.string().trim().min(2, "Add a title"),
  intro: z.string().trim(),
  lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the date of this version"),
  isDraft: z.boolean(),
  sections: z
    .array(z.object({ heading: z.string().trim().min(1, "Every section needs a heading"), body: z.string().trim() }))
    .min(1, "Keep at least one section"),
})

export async function saveLegalPage(slug: string, input: z.input<typeof legalInput>): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return { ok: false, error: "Legal pages are changed by admins only. Ask an admin." }
  if (sensitive(staff)) return NEEDS_CODE
  if (!["privacy", "terms", "cookies"].includes(slug)) return { ok: false, error: "Unknown page." }
  const parsed = legalInput.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message, fields: fieldErrors(parsed.error) }
  const { title, intro, lastUpdated, isDraft, sections } = parsed.data
  const supabase = await staffClient()
  const { error } = await supabase
    .from("legal_pages")
    .update({ title, intro, last_updated: lastUpdated, is_draft: isDraft, sections })
    .eq("slug", slug)
  if (error) return { ok: false, error: explain(error) }
  await refreshSite()
  return { ok: true, message: "Saved. The page on the website is updated." }
}

/* ------------------------------------------------------------ FAQs */

const faqInput = z.array(
  z.object({
    id: z.string().uuid().optional(),
    title: z.string().trim().min(2, "Every group needs a title"),
    items: z.array(
      z.object({
        id: z.string().uuid().optional(),
        question: z.string().trim().min(5, "Every question needs at least 5 characters"),
        answer: z.string().trim().min(5, "Every question needs an answer"),
        links: z.array(z.object({ label: z.string().trim().min(1), href: z.string().trim().min(1) })).default([]),
      }),
    ),
  }),
)

/** Saves the whole FAQ page in its new order. Removing questions or groups is for admins. */
export async function saveFaqs(input: z.input<typeof faqInput>): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const parsed = faqInput.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message }
  const supabase = await staffClient()

  const [{ data: oldGroups }, { data: oldItems }] = await Promise.all([
    supabase.from("faq_groups").select("id"),
    supabase.from("faq_items").select("id"),
  ])
  const keepGroups = new Set(parsed.data.flatMap((g) => (g.id ? [g.id] : [])))
  const keepItems = new Set(parsed.data.flatMap((g) => g.items.flatMap((i) => (i.id ? [i.id] : []))))
  const goneGroups = (oldGroups ?? []).filter((g) => !keepGroups.has(g.id)).map((g) => g.id)
  const goneItems = (oldItems ?? []).filter((i) => !keepItems.has(i.id)).map((i) => i.id)
  if ((goneGroups.length || goneItems.length) && !staff.isAdmin) {
    return { ok: false, error: "Only admins can remove questions or groups. Ask an admin, or put them back." }
  }

  for (const [gi, g] of parsed.data.entries()) {
    const groupRow = { title: g.title, position: gi }
    const res = g.id
      ? await supabase.from("faq_groups").update(groupRow).eq("id", g.id).select("id").single()
      : await supabase.from("faq_groups").insert(groupRow).select("id").single()
    if (res.error) return { ok: false, error: explain(res.error) }
    const groupId = res.data.id
    for (const [ii, item] of g.items.entries()) {
      const row = { group_id: groupId, question: item.question, answer: item.answer, links: item.links, position: ii }
      const r = item.id
        ? await supabase.from("faq_items").update(row).eq("id", item.id)
        : await supabase.from("faq_items").insert(row)
      if (r.error) return { ok: false, error: explain(r.error) }
    }
  }
  if (goneItems.length) {
    const { error } = await supabase.from("faq_items").delete().in("id", goneItems)
    if (error) return { ok: false, error: explain(error) }
  }
  if (goneGroups.length) {
    const { error } = await supabase.from("faq_groups").delete().in("id", goneGroups)
    if (error) return { ok: false, error: explain(error) }
  }
  await refreshSite()
  return { ok: true, message: "Saved. The FAQ page is updated." }
}

/* ------------------------------------------------------------ leadership */

/** A photo uploaded through the dashboard, or one of the site's own images. */
function isSafePhoto(url: string) {
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "")
  if (supabase && url.startsWith(`${supabase}/storage/v1/object/public/images/`)) return true
  return /^\/images\/[\w./-]+$/.test(url) && !url.includes("..")
}

const leaderInput = z.object({
  section: z.string().regex(/^[a-z0-9][a-z0-9-]{0,47}$/, "Choose a section"),
  name: z.string().trim().min(2, "Add the name"),
  role: z.string().trim().min(2, "Add the role"),
  organisation: z.string().trim(),
  bio: z.array(z.string()).transform((v) => v.map((p) => p.trim()).filter(Boolean)),
  photo_url: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : null))
    .refine((v) => v === null || isSafePhoto(v), "Upload the photo here; links to photos on other websites can't be used."),
  approval_note: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  position: z.number().int().min(0).default(0),
})

export async function saveLeader(id: string | null, input: z.input<typeof leaderInput>): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const parsed = leaderInput.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message, fields: fieldErrors(parsed.error) }
  const supabase = await staffClient()
  const oldPhoto = id ? (await supabase.from("leaders").select("photo_url").eq("id", id).maybeSingle()).data?.photo_url : null
  const res = id
    ? await supabase.from("leaders").update(parsed.data).eq("id", id).select("id").single()
    : await supabase.from("leaders").insert(parsed.data).select("id").single()
  if (res.error) {
    if (res.error.code === "23505") return { ok: false, error: "There is already a President. Edit that entry instead." }
    return { ok: false, error: explain(res.error) }
  }
  // Linked entries (the same person in other sections) take the same name, organisation and photo.
  const synced = await syncLinkedLeaders(supabase, res.data.id)
  if (!synced.ok) return synced
  const oldPhotos = [oldPhoto, ...synced.replacedPhotos].filter((u) => u && u !== parsed.data.photo_url)
  if (oldPhotos.length) {
    const { deleteUnusedFiles } = await import("@/lib/admin/media")
    await deleteUnusedFiles(oldPhotos)
  }
  await refreshSite()
  const also = synced.count ? ` Name, organisation and photo also updated in ${synced.count === 1 ? "1 linked entry" : `${synced.count} linked entries`}.` : ""
  return { ok: true, id: res.data.id, message: `Saved. The Leadership page is updated.${also}` }
}

type LeaderRow = { id: string; name: string; organisation: string; photo_url: string | null; person_id?: string | null }

/**
 * Copies one entry's name, organisation and photo to every entry linked to it.
 * A no-op until the person_id column exists (migration 20261126000029).
 */
async function syncLinkedLeaders(
  supabase: SupabaseClient,
  id: string,
): Promise<{ ok: true; count: number; replacedPhotos: string[] } | { ok: false; error: string }> {
  const { data: me } = await supabase.from("leaders").select("*").eq("id", id).maybeSingle<LeaderRow>()
  if (!me?.person_id) return { ok: true, count: 0, replacedPhotos: [] }
  const { data: others, error } = await supabase.from("leaders").select("*").eq("person_id", me.person_id).neq("id", id).returns<LeaderRow[]>()
  if (error) return { ok: false, error: explain(error) }
  if (!others?.length) return { ok: true, count: 0, replacedPhotos: [] }
  const { error: e } = await supabase
    .from("leaders")
    .update({ name: me.name, organisation: me.organisation, photo_url: me.photo_url })
    .eq("person_id", me.person_id)
    .neq("id", id)
  if (e) return { ok: false, error: explain(e) }
  const replacedPhotos = others.map((o) => o.photo_url).filter((u): u is string => Boolean(u) && u !== me.photo_url)
  return { ok: true, count: others.length, replacedPhotos }
}

/**
 * Links two entries as the same person. The entry being edited wins on name and
 * organisation; its photo is used, or the other entry's if it has none. Bios stay separate.
 */
export async function linkLeader(id: string, otherId: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (id === otherId) return { ok: false, error: "Choose a different entry." }
  const supabase = await staffClient()
  const { data: rows, error } = await supabase.from("leaders").select("*").in("id", [id, otherId]).returns<LeaderRow[]>()
  if (error) return { ok: false, error: explain(error) }
  const me = rows?.find((r) => r.id === id)
  const other = rows?.find((r) => r.id === otherId)
  if (!me || !other) return { ok: false, error: "One of those entries no longer exists. Reload the page." }
  if (!("person_id" in me)) return { ok: false, error: "Linking needs a database update first (migration 20261126000029_leader_links). Ask the developer to run it." }
  const group = me.person_id ?? other.person_id ?? crypto.randomUUID()
  // Merging two existing groups: move the other group's entries into this one.
  if (other.person_id && other.person_id !== group) {
    const { error: e } = await supabase.from("leaders").update({ person_id: group }).eq("person_id", other.person_id)
    if (e) return { ok: false, error: explain(e) }
  }
  const { error: e2 } = await supabase.from("leaders").update({ person_id: group }).in("id", [id, otherId])
  if (e2) return { ok: false, error: explain(e2) }
  // Keep a photo if only the other entry has one.
  if (!me.photo_url && other.photo_url) {
    const { error: e3 } = await supabase.from("leaders").update({ photo_url: other.photo_url }).eq("id", id)
    if (e3) return { ok: false, error: explain(e3) }
  }
  const synced = await syncLinkedLeaders(supabase, id)
  if (!synced.ok) return synced
  if (synced.replacedPhotos.length) {
    const { deleteUnusedFiles } = await import("@/lib/admin/media")
    await deleteUnusedFiles(synced.replacedPhotos)
  }
  await refreshSite()
  revalidatePath("/admin/leadership")
  return { ok: true, message: `Linked. ${me.name}'s name, organisation and photo now stay the same in ${synced.count + 1} entries.` }
}

/** Unlinks an entry from the others; it keeps its current name, organisation and photo. */
export async function unlinkLeader(id: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const supabase = await staffClient()
  const { data: me, error } = await supabase.from("leaders").select("*").eq("id", id).maybeSingle<LeaderRow>()
  if (error) return { ok: false, error: explain(error) }
  if (!me?.person_id) return { ok: true, message: "Not linked." }
  const { error: e } = await supabase.from("leaders").update({ person_id: null }).eq("id", id)
  if (e) return { ok: false, error: explain(e) }
  // A group of one is no group.
  const { data: rest } = await supabase.from("leaders").select("id").eq("person_id", me.person_id)
  if (rest && rest.length === 1) await supabase.from("leaders").update({ person_id: null }).eq("id", rest[0].id)
  await refreshSite()
  revalidatePath("/admin/leadership")
  return { ok: true, message: "Unlinked. Changes to this entry no longer carry over." }
}

export async function deleteLeader(id: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return ADMINS_ONLY
  const supabase = await staffClient()
  const photo = (await supabase.from("leaders").select("photo_url").eq("id", id).maybeSingle()).data?.photo_url
  const { error } = await supabase.from("leaders").delete().eq("id", id)
  if (error) return { ok: false, error: explain(error) }
  const { deleteUnusedFiles } = await import("@/lib/admin/media")
  await deleteUnusedFiles([photo])
  await refreshSite()
  return { ok: true, message: "Removed." }
}

/** Moves a person one place up or down within their section; the website shows them in this order. */
export async function moveLeader(id: string, direction: "up" | "down"): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const supabase = await staffClient()
  const { data: me, error: e1 } = await supabase.from("leaders").select("section").eq("id", id).maybeSingle()
  if (e1) return { ok: false, error: explain(e1) }
  if (!me) return { ok: false, error: "That person no longer exists." }
  const { data: rows, error } = await supabase.from("leaders").select("id, position").eq("section", me.section).order("position").order("name")
  if (error) return { ok: false, error: explain(error) }
  const list = rows ?? []
  const i = list.findIndex((r) => r.id === id)
  const j = direction === "up" ? i - 1 : i + 1
  if (i < 0 || j < 0 || j >= list.length) return { ok: true, message: "Already there." }
  ;[list[i], list[j]] = [list[j], list[i]]
  // Renumber the whole section 1, 2, 3… so ties (e.g. several people added at 99) can't scramble the order.
  for (const [n, r] of list.entries()) {
    if (r.position === n + 1) continue
    const { error: e } = await supabase.from("leaders").update({ position: n + 1 }).eq("id", r.id)
    if (e) return { ok: false, error: explain(e) }
  }
  await refreshSite()
  revalidatePath("/admin/leadership")
  return { ok: true, message: "Moved." }
}

export async function saveQuote(input: { text: string; attribution: string }): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return { ok: false, error: "The President's quote is changed by admins only. Ask an admin." }
  const parsed = z
    .object({ text: z.string().trim().min(1, "Add the quote"), attribution: z.string().trim().min(1, "Add who said it") })
    .safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message }
  const supabase = await staffClient()
  const { error } = await supabase.from("settings").upsert({ key: "president_quote", value: parsed.data })
  if (error) return { ok: false, error: explain(error) }
  await refreshSite()
  return { ok: true, message: "Quote saved." }
}

/* Leadership sections: President (fixed), Executive committee, Secretariat and any CEAZ adds. */

const sectionTitle = z.string().trim().min(1, "A heading can't be empty").max(60, "Keep headings under 60 characters")
const sectionKey = z.string().regex(/^[a-z0-9][a-z0-9-]{0,47}$/)

/** Adds a section at the bottom of the Leadership page. */
export async function createLeadershipSection(title: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const parsed = sectionTitle.safeParse(title)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message }
  const supabase = await staffClient()
  const { data: existing } = await supabase.from("leadership_sections").select("key, position")
  const taken = new Set((existing ?? []).map((r) => r.key))
  const base = slugify(parsed.data).slice(0, 40) || "section"
  let key = base
  for (let n = 2; taken.has(key); n++) key = `${base}-${n}`
  const position = Math.max(0, ...(existing ?? []).map((r) => r.position)) + 1
  const { error } = await supabase.from("leadership_sections").insert({ key, title: parsed.data, position })
  if (error) return { ok: false, error: explain(error) }
  await refreshSite()
  revalidatePath("/admin/leadership")
  return { ok: true, id: key, message: `Section "${parsed.data}" added. Add people to it; it shows on the website once it has someone.` }
}

/** Renames a section heading; the website follows. */
export async function renameLeadershipSection(key: string, title: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const k = sectionKey.safeParse(key)
  const t = sectionTitle.safeParse(title)
  if (!k.success) return { ok: false, error: "Unknown section." }
  if (!t.success) return { ok: false, error: t.error.issues[0].message }
  const supabase = await staffClient()
  const { data, error } = await supabase.from("leadership_sections").update({ title: t.data }).eq("key", k.data).select("key").maybeSingle()
  if (error) return { ok: false, error: explain(error) }
  if (!data) return { ok: false, error: "That section no longer exists." }
  await refreshSite()
  revalidatePath("/admin/leadership")
  return { ok: true, message: "Heading saved." }
}

/** Moves a section one place up or down (the President section always stays first). */
export async function moveLeadershipSection(key: string, direction: "up" | "down"): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const supabase = await staffClient()
  const { data: rows, error } = await supabase.from("leadership_sections").select("key, position").neq("key", "president").order("position").order("key")
  if (error) return { ok: false, error: explain(error) }
  const list = rows ?? []
  const i = list.findIndex((r) => r.key === key)
  const j = direction === "up" ? i - 1 : i + 1
  if (i < 0 || j < 0 || j >= list.length) return { ok: true, message: "Already there." }
  ;[list[i], list[j]] = [list[j], list[i]]
  for (const [n, r] of list.entries()) {
    if (r.position === n + 1) continue
    const { error: e } = await supabase.from("leadership_sections").update({ position: n + 1 }).eq("key", r.key)
    if (e) return { ok: false, error: explain(e) }
  }
  await refreshSite()
  revalidatePath("/admin/leadership")
  return { ok: true, message: "Moved." }
}

/** Deletes a section and the people in it. Admins only; the President section can't be deleted. */
export async function deleteLeadershipSection(key: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return ADMINS_ONLY
  if (key === "president") return { ok: false, error: "The President section can be renamed but not deleted." }
  const supabase = await staffClient()
  const photos = ((await supabase.from("leaders").select("photo_url").eq("section", key)).data ?? []).map((r) => r.photo_url)
  const { data, error } = await supabase.from("leadership_sections").delete().eq("key", key).select("title").maybeSingle()
  if (error) return { ok: false, error: explain(error) }
  if (!data) return { ok: false, error: "That section no longer exists." }
  const { deleteUnusedFiles } = await import("@/lib/admin/media")
  await deleteUnusedFiles(photos)
  await refreshSite()
  revalidatePath("/admin/leadership")
  return { ok: true, message: `Section "${data.title}" deleted.` }
}

/* ------------------------------------------------------------ membership categories and fees (admins) */

const feeText = z.string().trim().max(40, "Keep each fee short, e.g. 250 or On request")
const categoryInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Every category needs a name").max(80, "Keep category names under 80 characters"),
  who: z.string().trim().max(300, "Keep the description under 300 characters"),
  examples: z.array(z.string()).transform((v) => v.map((e) => e.trim()).filter(Boolean).slice(0, 8)),
  fee_usd: feeText,
  fee_zig: feeText,
  photo: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
})
const categoriesInput = z.object({
  categories: z.array(categoryInput).max(20, "Keep it to 20 categories or fewer"),
  note: z.string().trim().max(300, "Keep the note under 300 characters"),
})

/**
 * Saves the whole list of membership categories in its order: new ones are
 * added, changed ones updated, removed ones deleted. Admins only: these are
 * money figures, like wages.
 */
export async function saveMembershipCategories(input: z.input<typeof categoriesInput>): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return { ok: false, error: "Membership fees are changed by admins only. Ask an admin." }
  const parsed = categoriesInput.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message }
  const { photos } = await import("@/content/images")
  for (const c of parsed.data.categories) {
    if (c.photo && !(c.photo in photos) && !isSafePhoto(c.photo)) {
      return { ok: false, error: `The photo for "${c.name}" isn't one of the site's photos or an upload. Choose or upload another.` }
    }
  }
  const supabase = await staffClient()
  const { data: existing, error: readError } = await supabase.from("membership_categories").select("id, photo")
  if (readError) return { ok: false, error: explain(readError) }
  const keep = new Set(parsed.data.categories.flatMap((c) => (c.id ? [c.id] : [])))
  const gone = (existing ?? []).map((r) => r.id).filter((id) => !keep.has(id))
  if (gone.length) {
    const { error } = await supabase.from("membership_categories").delete().in("id", gone)
    if (error) return { ok: false, error: explain(error) }
  }
  for (const [i, c] of parsed.data.categories.entries()) {
    const row = { name: c.name, who: c.who, examples: c.examples, fee_usd: c.fee_usd, fee_zig: c.fee_zig, photo: c.photo, position: i + 1 }
    const { error } = c.id
      ? await supabase.from("membership_categories").update(row).eq("id", c.id)
      : await supabase.from("membership_categories").insert(row)
    if (error) return { ok: false, error: explain(error) }
  }
  const { error } = await supabase.from("settings").upsert({ key: "membership_fees", value: { note: parsed.data.note } })
  if (error) return { ok: false, error: explain(error) }
  const stillUsed = new Set(parsed.data.categories.map((c) => c.photo))
  const { deleteUnusedFiles } = await import("@/lib/admin/media")
  await deleteUnusedFiles((existing ?? []).map((r) => r.photo).filter((p) => p && !stillUsed.has(p)))
  await refreshSite()
  revalidatePath("/admin/membership-fees")
  return { ok: true, message: "Saved. The Membership page shows the changes." }
}

/* ------------------------------------------------------------ partners (admins) */

const optionalHttps = z
  .string()
  .trim()
  .nullish()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^https:\/\/[^\s]+$/.test(v), "Use a full web address starting https://")

const partnerInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Every partner needs its full name").max(120, "Keep the name under 120 characters"),
  short_name: z.string().trim().min(1, "Add a short name, e.g. HAZ").max(30, "Keep the short name under 30 characters"),
  relationship: z.string().trim().max(400, "Keep the description under 400 characters"),
  url: optionalHttps,
  profile_url: optionalHttps,
  logo: z
    .string()
    .nullish()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || isSafePhoto(v) || /^\/partners\/[\w.-]+$/.test(v), "Upload the logo here; links to logos on other websites can't be used."),
  logo_permission: z.boolean(),
})
const partnersInput = z.object({ partners: z.array(partnerInput).max(30, "Keep it to 30 partners or fewer") })

/**
 * Saves the whole list of partners in its order: new ones are added, changed
 * ones updated, removed ones deleted, and logos no longer used are cleaned up.
 * Admins only.
 */
export async function savePartners(input: z.input<typeof partnersInput>): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return { ok: false, error: "Partners are changed by admins only. Ask an admin." }
  const parsed = partnersInput.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message }
  const supabase = await staffClient()
  const { data: existing, error: readError } = await supabase.from("partners").select("id, logo")
  if (readError) return { ok: false, error: explain(readError) }
  const keep = new Set(parsed.data.partners.flatMap((p) => (p.id ? [p.id] : [])))
  const gone = (existing ?? []).map((r) => r.id).filter((id) => !keep.has(id))
  if (gone.length) {
    const { error } = await supabase.from("partners").delete().in("id", gone)
    if (error) return { ok: false, error: explain(error) }
  }
  for (const [i, p] of parsed.data.partners.entries()) {
    const row = {
      name: p.name,
      short_name: p.short_name,
      relationship: p.relationship,
      url: p.url,
      profile_url: p.profile_url,
      logo: p.logo,
      logo_permission: p.logo_permission,
      position: i + 1,
    }
    const { error } = p.id ? await supabase.from("partners").update(row).eq("id", p.id) : await supabase.from("partners").insert(row)
    if (error) return { ok: false, error: explain(error) }
  }
  const stillUsed = new Set(parsed.data.partners.map((p) => p.logo))
  const { deleteUnusedFiles } = await import("@/lib/admin/media")
  await deleteUnusedFiles((existing ?? []).map((r) => r.logo).filter((l) => l && !stillUsed.has(l)))
  await refreshSite()
  revalidatePath("/admin/partners")
  return { ok: true, message: "Saved. The home page and the Partners page show the changes." }
}

/* ------------------------------------------------------------ contact details, conditions (admins) */

const settingLabels = {
  contact: "Contact details saved. The website shows them everywhere, including the legal pages.",
  conditions: "Saved. The Conditions summary on the Labour Desk is updated.",
} as const

/** Saves one of the site-wide records. Admins only: contact details, figures and legal obligations. */
export async function saveSiteSetting(name: string, value: unknown): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return { ok: false, error: "Only admins can change this. Ask an admin." }
  if (name === "contact" && sensitive(staff)) return NEEDS_CODE
  const { siteSettings } = await import("@/lib/admin/site-settings")
  if (!(name in siteSettings)) return { ok: false, error: "Unknown setting." }
  const setting = siteSettings[name as keyof typeof siteSettings]
  const parsed = setting.schema.safeParse(value)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return { ok: false, error: issue.message, fields: fieldErrors(parsed.error) }
  }
  const supabase = await staffClient()
  const { error } = await supabase.from("settings").upsert({ key: setting.key, value: parsed.data })
  if (error) return { ok: false, error: explain(error) }
  await refreshSite()
  revalidatePath("/admin", "layout")
  return { ok: true, message: settingLabels[name as keyof typeof settingLabels] }
}

/* ------------------------------------------------------------ wages */

const rateInput = z
  .union([z.number(), z.string()])
  .nullish()
  .transform((v, ctx) => {
    if (v === null || v === undefined || v === "") return null
    const n = typeof v === "number" ? v : Number(String(v).replace(/,/g, ""))
    if (!Number.isFinite(n) || n < 0) {
      ctx.addIssue({ code: "custom", message: "Rates must be numbers, with no currency sign" })
      return z.NEVER
    }
    return Math.round(n * 100) / 100
  })

const scheduleInput = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only."),
  title: z.string().trim().min(5, "Add a title, e.g. Minimum wages from 1 July 2026"),
  effective_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the date it takes effect"),
  effective_to: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v : null)),
  source_instrument: z.string().trim().min(2, "Name the instrument or circular the figures come from"),
  source_document_slug: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  currency: z.enum(["USD", "ZiG"]),
  payment_note: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  rows: z
    .array(
      z.object({
        grade: z.string().trim().min(1, "Every row needs a grade"),
        examples: z
          .string()
          .nullish()
          .transform((v) => (v && v.trim() ? v.trim() : undefined)),
        rates: z.object({ "1A": rateInput, "1": rateInput, "2": rateInput }),
      }),
    )
    .min(1, "Add at least one grade"),
  allowances: z.array(
    z.object({
      name: z.string().trim().min(1, "Every allowance needs a name"),
      amount: z.coerce.number().nonnegative("Allowance amounts must be numbers"),
      unit: z.string().trim().min(1),
      note: z
        .string()
        .nullish()
        .transform((v) => (v && v.trim() ? v.trim() : undefined)),
    }),
  ),
  notes: z.array(z.string()).transform((v) => v.map((n) => n.trim()).filter(Boolean)),
  verified_by: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
})

/**
 * Saves a wage schedule. Editors keep schedules as drafts; making one current
 * (and archiving the one it replaces) is for admins, and needs a named checker.
 */
export async function saveSchedule(
  id: string | null,
  input: z.input<typeof scheduleInput>,
  intent: "save" | "make-current" | "archive" | "back-to-draft" = "save",
): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (intent !== "save" && !staff.isAdmin) return ADMINS_ONLY
  if (intent === "make-current" && sensitive(staff)) return NEEDS_CODE
  const parsed = scheduleInput.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message, fields: fieldErrors(parsed.error) }
  if (intent === "make-current" && !parsed.data.verified_by) {
    return {
      ok: false,
      error: "Before it goes live, add who checked every figure against the signed source, and when.",
      fields: { verified_by: "Required before the schedule goes live" },
    }
  }
  const supabase = await staffClient()
  const row: Record<string, unknown> = { ...parsed.data }
  if (intent === "archive") row.status = "superseded"
  if (intent === "back-to-draft") row.status = "draft"

  const saved = id
    ? await supabase.from("wage_schedules").update(row).eq("id", id).select("id").single()
    : await supabase.from("wage_schedules").insert({ ...row, status: "draft" }).select("id").single()
  if (saved.error) {
    // The reference is made from the title; on a clash, show it so it can be changed.
    if (saved.error.code === "23505" && saved.error.message.includes("code")) {
      const msg = "Another schedule already uses this reference."
      return { ok: false, error: `${msg} Change it below and save again.`, fields: { code: msg } }
    }
    return { ok: false, error: explain(saved.error) }
  }

  if (intent === "make-current") {
    // The schedule it replaces moves to the archive, ending the day before.
    const { data: live } = await supabase.from("wage_schedules").select("id, effective_to").eq("status", "current").neq("id", saved.data.id)
    for (const old of live ?? []) {
      const dayBefore = new Date(`${parsed.data.effective_from}T12:00:00Z`)
      dayBefore.setUTCDate(dayBefore.getUTCDate() - 1)
      const { error } = await supabase
        .from("wage_schedules")
        .update({ status: "superseded", effective_to: old.effective_to ?? dayBefore.toISOString().slice(0, 10) })
        .eq("id", old.id)
      if (error) return { ok: false, error: explain(error) }
    }
    const { error } = await supabase.from("wage_schedules").update({ status: "current" }).eq("id", saved.data.id)
    if (error) return { ok: false, error: explain(error) }
  }

  await refreshSite()
  const message = {
    save: "Saved.",
    "make-current": "Live. The wages page and home page banner now show this schedule.",
    archive: "Moved to the archive.",
    "back-to-draft": "Back to draft. It's off the website.",
  }[intent]
  return { ok: true, id: saved.data.id, message }
}

export async function deleteSchedule(id: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return ADMINS_ONLY
  if (sensitive(staff)) return NEEDS_CODE
  const supabase = await staffClient()
  const { error } = await supabase.from("wage_schedules").delete().eq("id", id)
  if (error) return { ok: false, error: explain(error) }
  await refreshSite()
  return { ok: true, message: "Deleted." }
}

/* ------------------------------------------------------------ people and accounts */

/*
 * Who may look after whose account (least privilege, separation of duties):
 *   admins look after EDITORS only; super admins look after everyone, and
 *   alone grant the admin and super admin roles and set temporary passwords.
 * Nobody acts on their own account here (that's what another super admin is
 * for), every action needs a fresh authenticator code, and account actions
 * that Supabase handles outside the database are written to the audit log.
 * The database enforces the same rules for roles and access (migration
 * 20261117000024_super_admin).
 */
const SUPER_ONLY: ActionResult = { ok: false, error: "Only a super admin can do this. Ask a super admin." }
type StaffRole = "editor" | "admin" | "superadmin"
type Target = { id: string; name: string; role: StaffRole; email: string }

/** The service-key client, or a plain-words error when the server isn't set up for it. */
async function service(job: string): Promise<{ client: SupabaseClient } | { error: ActionResult }> {
  try {
    const { serviceClient } = await import("@/lib/supabase/service")
    return { client: serviceClient() }
  } catch {
    return { error: { ok: false, error: `${job} needs SUPABASE_SERVICE_ROLE_KEY on the server.` } }
  }
}

/** Checks the caller may act on this person's account; returns who they are. */
async function accountTarget(staff: Staff, id: string): Promise<{ target: Target } | { error: ActionResult }> {
  if (!staff.isAdmin) return { error: ADMINS_ONLY }
  if (id === staff.id) return { error: { ok: false, error: "You can't do this to your own account. Ask a super admin." } }
  const supabase = await staffClient()
  const { data } = await supabase.from("profiles").select("full_name, role").eq("id", id).maybeSingle()
  if (!data) return { error: { ok: false, error: "That person is no longer on the dashboard." } }
  const role = data.role as StaffRole
  if (role !== "editor" && !staff.isSuperAdmin) {
    return { error: { ok: false, error: "Admins look after editors' accounts. Ask a super admin to do this for an admin." } }
  }
  return { target: { id, name: data.full_name || "this person", role, email: "" } }
}

/** Records an account action (passwords, sign-outs, two-step resets) in the audit log. */
async function logAccount(client: SupabaseClient, staff: Staff, action: string, target: Target) {
  await client.from("audit_log").insert({
    actor: staff.id,
    actor_name: staff.name,
    action,
    table_name: "accounts",
    row_id: target.id,
    label: target.name,
  })
}

/** Emails the person that someone else changed their account (when email is set up). */
async function tellThem(staff: Staff, id: string, what: string) {
  const { emailConfigured, notifyAccountChange } = await import("@/lib/email")
  if (!emailConfigured()) return
  const s = await service("Email")
  if ("error" in s) return
  const { data } = await s.client.auth.admin.getUserById(id)
  notifyAccountChange(data.user?.email, staff.name, what)
}

/** The live website's address, for links in emails (never built from what the browser sends in production). */
async function siteUrl() {
  const { headers } = await import("next/headers")
  const h = await headers()
  const host = h.get("host") ?? ""
  return (
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.NODE_ENV === "production" ? `https://${host}` : `${h.get("x-forwarded-proto") ?? "http"}://${host}`)
  ).replace(/\/$/, "")
}

const inviteInput = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  name: z.string().trim().min(2, "Add their name").max(80),
  role: z.enum(["editor", "admin"]),
})

/** Emails an invitation; the person chooses their own password from the link. Only super admins invite admins. */
export async function inviteStaff(input: z.input<typeof inviteInput>): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return ADMINS_ONLY
  if (sensitive(staff)) return NEEDS_CODE
  const parsed = inviteInput.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message, fields: fieldErrors(parsed.error) }
  if (parsed.data.role !== "editor" && !staff.isSuperAdmin) {
    return { ok: false, error: "Only a super admin can invite an admin. Invite them as an editor, or ask a super admin.", fields: { role: "Editor only" } }
  }
  const s = await service("Invitations")
  if ("error" in s) return { ok: false, error: "Invitations aren't set up yet: the server needs SUPABASE_SERVICE_ROLE_KEY (see docs/content-dashboard.md)." }
  // The link in the email always points at the live website (NEXT_PUBLIC_SITE_URL), even when the
  // invite is sent from a local copy.
  const { error } = await s.client.auth.admin.inviteUserByEmail(parsed.data.email, {
    data: { full_name: parsed.data.name, role: parsed.data.role },
    redirectTo: `${await siteUrl()}/admin/auth/confirm?next=/admin/set-password`,
  })
  if (error) {
    return {
      ok: false,
      error: /already/i.test(error.message) ? "That email already has an account." : `Could not send the invitation: ${error.message}`,
    }
  }
  return { ok: true, message: `Invitation sent to ${parsed.data.email}. The link works once and expires in 24 hours.` }
}

const roleNames: Record<StaffRole, string> = { editor: "an editor", admin: "an admin", superadmin: "a super admin" }

/** Changes someone's role. Granting or removing admin or super admin is for super admins only. */
export async function setStaffRole(id: string, role: StaffRole): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return ADMINS_ONLY
  if (!staff.isSuperAdmin) return SUPER_ONLY
  if (sensitive(staff)) return NEEDS_CODE
  if (id === staff.id) return { ok: false, error: "You can't change your own role. Ask another super admin." }
  if (!(role in roleNames)) return { ok: false, error: "Unknown role." }
  const supabase = await staffClient()
  const { error } = await supabase.from("profiles").update({ role }).eq("id", id)
  if (error) return { ok: false, error: explain(error) }
  revalidatePath("/admin/people")
  await tellThem(staff, id, `changed your dashboard role to ${roleNames[role]}`)
  return { ok: true, message: `Now ${roleNames[role]}.` }
}

export async function removeStaff(id: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const t = await accountTarget(staff, id)
  if ("error" in t) return t.error
  if (sensitive(staff)) return NEEDS_CODE
  const s = await service("Removing people")
  if ("error" in s) return s.error
  // The database refuses this if it would leave no super admin.
  const { error } = await s.client.auth.admin.deleteUser(id)
  if (error) {
    if (/super admin/i.test(error.message)) return { ok: false, error: "The dashboard must always have at least one super admin with access." }
    return { ok: false, error: `Could not remove them: ${error.message}` }
  }
  await logAccount(s.client, staff, "removed the account of", t.target)
  revalidatePath("/admin/people")
  return { ok: true, message: "Removed. They can no longer sign in." }
}

/**
 * Revoke or restore someone's dashboard access. Their account and history stay;
 * the database refuses them every staff right while revoked, from their next
 * click, and revoking also ends their open sessions. Restoring gives back the same role.
 */
export async function setStaffAccess(id: string, revoked: boolean): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const t = await accountTarget(staff, id)
  if ("error" in t) return t.error
  if (sensitive(staff)) return NEEDS_CODE
  const supabase = await staffClient()
  const { data, error } = await supabase.from("profiles").update({ revoked: Boolean(revoked) }).eq("id", id).select("full_name").maybeSingle()
  if (error) return { ok: false, error: explain(error) }
  if (!data) return { ok: false, error: "That person is no longer on the dashboard." }
  if (revoked) {
    const s = await service("Signing them out")
    if (!("error" in s)) await s.client.rpc("end_all_sessions", { target: id })
  }
  revalidatePath("/admin/people")
  await tellThem(staff, id, revoked ? "turned off your access to the CEAZ dashboard" : "restored your access to the CEAZ dashboard")
  const who = data.full_name || "They"
  return {
    ok: true,
    message: revoked ? `Access revoked. ${who} can no longer open the dashboard.` : `Access restored. ${who} can sign in again.`,
  }
}

/**
 * Emails a password reset link to the person's own address (the safest way
 * to help someone who forgot their password: only they see the new one).
 */
export async function sendPasswordReset(id: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const t = await accountTarget(staff, id)
  if ("error" in t) return t.error
  if (sensitive(staff)) return NEEDS_CODE
  const s = await service("Password reset links")
  if ("error" in s) return s.error
  const { data: user, error: findError } = await s.client.auth.admin.getUserById(id)
  if (findError || !user.user?.email) return { ok: false, error: "Couldn't find their email address." }
  const { error } = await s.client.auth.resetPasswordForEmail(user.user.email, {
    redirectTo: `${await siteUrl()}/admin/auth/confirm?next=/admin/set-password`,
  })
  if (error) {
    return { ok: false, error: error.status === 429 ? "Too many emails just now. Wait a few minutes, then try again." : `Could not send it: ${error.message}` }
  }
  await logAccount(s.client, staff, "sent a password reset link to", t.target)
  return { ok: true, message: `Reset link sent to ${user.user.email}. It works once and expires in 1 hour.` }
}

/**
 * Super admins only, for when the person can't get email: sets a temporary
 * password the super admin gives them in person or by phone. It signs them
 * out everywhere, and they must choose their own password at their next
 * sign-in. Two-step sign-in still applies.
 */
export async function setTemporaryPassword(id: string, password: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isSuperAdmin) return SUPER_ONLY
  const t = await accountTarget(staff, id)
  if ("error" in t) return t.error
  if (sensitive(staff)) return NEEDS_CODE
  const s = await service("Setting a password")
  if ("error" in s) return s.error
  const { data: user } = await s.client.auth.admin.getUserById(id)
  const { passwordProblem } = await import("@/lib/admin/password")
  const problem = passwordProblem(String(password ?? ""), [t.target.name, user.user?.email ?? ""])
  if (problem) return { ok: false, error: problem, fields: { password: problem } }
  const { error } = await s.client.auth.admin.updateUserById(id, { password })
  if (error) {
    if (/weak|pwned|leaked|breach/i.test(error.message)) {
      return { ok: false, error: "That password has appeared in a public data breach. Choose another.", fields: { password: "Choose another" } }
    }
    return { ok: false, error: `Could not set the password: ${error.message}` }
  }
  await s.client.from("profiles").update({ must_change_password: true }).eq("id", id)
  await s.client.rpc("end_all_sessions", { target: id })
  await logAccount(s.client, staff, "set a temporary password for", t.target)
  await tellThem(staff, id, "set a temporary password on your account and signed you out everywhere. You'll choose your own password when you next sign in")
  revalidatePath("/admin/people")
  return {
    ok: true,
    message: `Temporary password set for ${t.target.name}, and they've been signed out everywhere. Tell them in person or by phone, never by email or chat. They'll choose their own when they next sign in.`,
  }
}

/** Ends every session someone has, on every device (for a lost laptop or a shared computer left signed in). */
export async function signOutEverywhere(id: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const t = await accountTarget(staff, id)
  if ("error" in t) return t.error
  if (sensitive(staff)) return NEEDS_CODE
  const s = await service("Signing someone out")
  if ("error" in s) return s.error
  const { error } = await s.client.rpc("end_all_sessions", { target: id })
  if (error) return { ok: false, error: `Could not sign them out: ${error.message}` }
  await logAccount(s.client, staff, "signed out everywhere", t.target)
  await tellThem(staff, id, "signed you out of the CEAZ dashboard on every device")
  return { ok: true, message: `${t.target.name} has been signed out on every device. They can sign in again with their password and code.` }
}

/* ------------------------------------------------------------ news emails to subscribers */

export type NewsEmailInfo = { subscribers: number; emailedAt: string | null; emailedCount: number | null; canSend: boolean; reason?: string }

/** For the "Email this story to subscribers?" question after publishing. */
export async function newsEmailInfo(newsId: string): Promise<NewsEmailInfo | null> {
  const staff = await getStaff()
  if (!staff?.verified || !staff.isAdmin) return null
  const supabase = await staffClient()
  const { data: story } = await supabase.from("news").select("status, is_sample, emailed_at, emailed_count").eq("id", newsId).maybeSingle()
  if (!story) return null
  const { count } = await supabase.from("news_subscribers").select("id", { count: "exact", head: true }).is("unsubscribed_at", null)
  const { emailConfigured } = await import("@/lib/email")
  const reason = !emailConfigured()
    ? "Email isn't set up on the server yet."
    : story.is_sample
      ? "Sample stories can't be emailed."
      : story.status !== "published"
        ? "Publish it first."
        : story.emailed_at
          ? "Already emailed."
          : !count
            ? "Nobody has signed up for news emails yet."
            : undefined
  return { subscribers: count ?? 0, emailedAt: story.emailed_at, emailedCount: story.emailed_count, canSend: !reason, reason }
}

/** Emails a published story to everyone on the news list, once. Admins only. */
export async function emailNewsToSubscribers(newsId: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return ADMINS_ONLY
  const { rateLimit } = await import("@/lib/rate-limit")
  if (!rateLimit(`news-email:${staff.id}`, 5, 10 * 60_000).ok) return { ok: false, error: "Too many sends just now. Wait a few minutes." }
  const { sendNewsToSubscribers } = await import("@/lib/news-mailer")
  const r = await sendNewsToSubscribers(newsId, staff.id)
  if (!r.ok) return { ok: false, error: r.error }
  const s = await service("Audit")
  if (!("error" in s)) {
    const { data } = await s.client.from("news").select("title").eq("id", newsId).maybeSingle()
    await s.client.from("audit_log").insert({
      actor: staff.id,
      actor_name: staff.name,
      action: `emailed ${r.sent} ${r.sent === 1 ? "subscriber" : "subscribers"} about`,
      table_name: "news",
      row_id: newsId,
      label: data?.title ?? "",
    })
  }
  revalidatePath(`/admin/news/${newsId}`)
  return {
    ok: true,
    message: r.failed
      ? `Emailed to ${r.sent} subscribers. ${r.failed} couldn't be sent (Resend's daily limit may have been reached).`
      : `Emailed to ${r.sent} ${r.sent === 1 ? "subscriber" : "subscribers"}.`,
  }
}

/* ------------------------------------------------------------ membership applications */

const applicationUpdate = z.object({
  status: z.enum(["new", "contacted", "approved", "declined"]),
  notes: z.string().max(5000, "Keep notes under 5,000 characters"),
})

/** Staff record where an application stands, with internal notes (never shown to the applicant). */
export async function updateApplication(id: string, input: z.input<typeof applicationUpdate>): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const parsed = applicationUpdate.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message }
  const supabase = await staffClient()
  const { error, count } = await supabase.from("membership_applications").update(parsed.data, { count: "exact" }).eq("id", id)
  if (error) return { ok: false, error: explain(error) }
  if (!count) return { ok: false, error: "That application no longer exists." }
  revalidatePath("/admin/applications", "layout")
  return { ok: true, message: "Saved." }
}

export async function deleteApplication(id: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return ADMINS_ONLY
  if (sensitive(staff)) return NEEDS_CODE
  const supabase = await staffClient()
  const { error } = await supabase.from("membership_applications").delete().eq("id", id)
  if (error) return { ok: false, error: explain(error) }
  revalidatePath("/admin/applications", "layout")
  return { ok: true, message: "Deleted." }
}

/** For a lost or replaced phone: removes someone's authenticator app so they set it up again at next sign-in. */
export async function resetTwoFactor(userId: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const t = await accountTarget(staff, userId)
  if ("error" in t) return t.error
  if (sensitive(staff)) return NEEDS_CODE
  const s = await service("Resetting two-step sign-in")
  if ("error" in s) return s.error
  const { data, error } = await s.client.auth.admin.mfa.listFactors({ userId })
  if (error) return { ok: false, error: `Could not reset: ${error.message}` }
  for (const f of data?.factors ?? []) {
    const { error: e } = await s.client.auth.admin.mfa.deleteFactor({ id: f.id, userId })
    if (e) return { ok: false, error: `Could not reset: ${e.message}` }
  }
  // Deleting a verified factor also ends their sessions (Supabase), so they sign in again.
  await logAccount(s.client, staff, "reset two-step sign-in for", t.target)
  await tellThem(staff, userId, "reset your two-step sign-in. You'll set up your authenticator app again when you next sign in")
  revalidatePath("/admin/people")
  return { ok: true, message: "Two-step sign-in reset. They'll set up their app again next time they sign in." }
}

/* ------------------------------------------------------------ contact messages */

const messageUpdate = z.object({
  status: z.enum(["new", "replied", "closed"]),
  notes: z.string().max(5000, "Keep notes under 5,000 characters"),
})

/** Staff record whether a message has been answered, with internal notes. */
export async function updateMessage(id: string, input: z.input<typeof messageUpdate>): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const parsed = messageUpdate.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message }
  const supabase = await staffClient()
  const { error, count } = await supabase.from("contact_messages").update(parsed.data, { count: "exact" }).eq("id", id)
  if (error) return { ok: false, error: explain(error) }
  if (!count) return { ok: false, error: "That message no longer exists." }
  revalidatePath("/admin/messages", "layout")
  return { ok: true, message: "Saved." }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  if (!staff.isAdmin) return ADMINS_ONLY
  if (sensitive(staff)) return NEEDS_CODE
  const supabase = await staffClient()
  const { error } = await supabase.from("contact_messages").delete().eq("id", id)
  if (error) return { ok: false, error: explain(error) }
  revalidatePath("/admin/messages", "layout")
  return { ok: true, message: "Deleted." }
}

/* ------------------------------------------------------------ notifications (the bell) */

export type Notice = {
  id: string
  kind: "application" | "message"
  title: string
  detail: string
  at: string
  href: string
  unread: boolean
}

/** New membership applications and contact messages for the bell: the latest few, and how many arrived since this person last looked. */
export async function getNotifications(): Promise<{ unread: number; items: Notice[] } | null> {
  const staff = await getStaff()
  if (!staff?.verified) return null
  const supabase = await staffClient()
  const { data: state } = await supabase.from("notification_state").select("seen_at").eq("user_id", staff.id).maybeSingle()
  const seen = state?.seen_at ?? "1970-01-01T00:00:00Z"
  const [apps, msgs, appCount, msgCount] = await Promise.all([
    supabase.from("membership_applications").select("id, organisation_name, contact_name, created_at").order("created_at", { ascending: false }).limit(8),
    supabase.from("contact_messages").select("id, name, subject, created_at").order("created_at", { ascending: false }).limit(8),
    supabase.from("membership_applications").select("id", { count: "exact", head: true }).gt("created_at", seen),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).gt("created_at", seen),
  ])
  const { subjectLabel } = await import("@/lib/admin/applications")
  const items: Notice[] = [
    ...(apps.data ?? []).map((a) => ({
      id: `a-${a.id}`,
      kind: "application" as const,
      title: `New membership application: ${a.organisation_name}`,
      detail: a.contact_name,
      at: a.created_at,
      href: `/admin/applications/${a.id}`,
      unread: a.created_at > seen,
    })),
    ...(msgs.data ?? []).map((m) => ({
      id: `m-${m.id}`,
      kind: "message" as const,
      title: `New message from ${m.name}`,
      detail: subjectLabel(m.subject),
      at: m.created_at,
      href: `/admin/messages/${m.id}`,
      unread: m.created_at > seen,
    })),
  ]
    .sort((x, y) => y.at.localeCompare(x.at))
    .slice(0, 8)
  return { unread: (appCount.count ?? 0) + (msgCount.count ?? 0), items }
}

/** Marks everything up to now as seen for this person. */
export async function markNotificationsRead(): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const supabase = await staffClient()
  const { error } = await supabase.from("notification_state").upsert({ user_id: staff.id, seen_at: new Date().toISOString() })
  if (error) return { ok: false, error: explain(error) }
  return { ok: true }
}

/* ------------------------------------------------------------ quick search (⌘K) */

export type SearchHit = { kind: string; title: string; detail: string; href: string }

/**
 * Finds anything in the dashboard by a few words: entries, wage schedules,
 * FAQs, leadership, applications and messages. Plain words only reach the
 * database filter. Each kind returns its best few matches.
 */
export async function searchDashboard(query: string): Promise<SearchHit[]> {
  const staff = await getStaff()
  if (!staff?.verified) return []
  const term = String(query ?? "").normalize("NFKC").replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60)
  if (term.length < 2) return []
  const like = `%${term}%`
  const supabase = await staffClient()
  const n = 5
  const [news, events, docs, wages, faqs, leaders, apps, msgs] = await Promise.all([
    supabase.from("news").select("id, title, status").ilike("title", like).limit(n),
    supabase.from("events").select("id, title, status").ilike("title", like).limit(n),
    supabase
      .from("documents")
      .select("id, title, status, si_number, year")
      .or(`title.ilike.${like},si_number.ilike.${like},summary.ilike.${like},type.ilike.${like},effective_date.ilike.${like}`)
      .order("sort_date", { ascending: false })
      .limit(8),
    supabase.from("wage_schedules").select("id, title, status").ilike("title", like).limit(n),
    supabase.from("faq_items").select("id, question").ilike("question", like).limit(n),
    supabase.from("leaders").select("id, name, role").ilike("name", like).limit(n),
    supabase
      .from("membership_applications")
      .select("id, organisation_name, contact_name, reference")
      .or(`organisation_name.ilike.${like},contact_name.ilike.${like},reference.ilike.${like}`)
      .limit(n),
    supabase
      .from("contact_messages")
      .select("id, name, organisation, subject, reference")
      .or(`name.ilike.${like},organisation.ilike.${like},reference.ilike.${like}`)
      .limit(n),
  ])
  const state = (s: string) => (s === "published" ? "Published" : s === "current" ? "In force" : s === "superseded" ? "Archived" : "Draft")
  return [
    ...(news.data ?? []).map((r) => ({ kind: "News", title: r.title || "Untitled", detail: state(r.status), href: `/admin/news/${r.id}` })),
    ...(events.data ?? []).map((r) => ({ kind: "Events", title: r.title || "Untitled", detail: state(r.status), href: `/admin/events/${r.id}` })),
    ...(docs.data ?? []).map((r) => ({
      kind: "CBA library",
      title: r.title || "Untitled",
      detail: [r.si_number, r.year, state(r.status)].filter(Boolean).join(" · "),
      href: `/admin/documents/${r.id}`,
    })),
    ...(wages.data ?? []).map((r) => ({ kind: "Wages", title: r.title || "Wage schedule", detail: state(r.status), href: `/admin/wages/${r.id}` })),
    ...(faqs.data ?? []).map((r) => ({ kind: "FAQs", title: r.question, detail: "Question", href: "/admin/faqs" })),
    ...(leaders.data ?? []).map((r) => ({ kind: "Leadership", title: r.name, detail: r.role, href: `/admin/leadership/${r.id}` })),
    ...(apps.data ?? []).map((r) => ({
      kind: "Applications",
      title: r.organisation_name,
      detail: [r.contact_name, r.reference].filter(Boolean).join(" · "),
      href: `/admin/applications/${r.id}`,
    })),
    ...(msgs.data ?? []).map((r) => ({
      kind: "Messages",
      title: r.name + (r.organisation ? `, ${r.organisation}` : ""),
      detail: [r.reference].filter(Boolean).join(" · ") || "Message",
      href: `/admin/messages/${r.id}`,
    })),
  ]
}

/* ------------------------------------------------------------ first-time tour */

/** Marks the tour as seen (true), or brings it back for another look (false). Only for yourself. */
export async function setOnboarded(done: boolean): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const supabase = await staffClient()
  const { error } = await supabase.rpc("set_onboarded", { done: Boolean(done) })
  if (error) return { ok: false, error: explain(error) }
  revalidatePath("/admin", "layout")
  return { ok: true }
}

/* ------------------------------------------------------------ confirm it's you (fresh authenticator code) */

/** Checks a fresh authenticator code, so the sensitive action that asked for it can go ahead. */
export async function confirmIdentity(code: string): Promise<ActionResult> {
  const staff = await getStaff()
  if (!staff?.verified) return NOT_SIGNED_IN
  const clean = String(code ?? "").replace(/\D/g, "")
  if (clean.length !== 6) return { ok: false, error: "Enter the 6-digit code from your authenticator app." }
  const { rateLimit } = await import("@/lib/rate-limit")
  if (!rateLimit(`reauth:${staff.id}`, 8, 10 * 60_000).ok) {
    return { ok: false, error: "Too many attempts. Wait 10 minutes, then try again." }
  }
  const supabase = await staffClient()
  const { data: factors } = await supabase.auth.mfa.listFactors()
  const factor = factors?.totp?.find((f) => f.status === "verified")
  if (!factor) return { ok: false, error: "Two-step sign-in isn't set up on this account." }
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: clean })
  if (error) return { ok: false, error: "That code didn't match. Check the app and try the newest code." }
  return { ok: true, message: "Confirmed." }
}
