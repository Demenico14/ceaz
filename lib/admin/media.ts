import "server-only"
import type { SupabaseClient } from "@supabase/supabase-js"
import { photos } from "@/content/images"
import { bodyFileUrls } from "@/lib/media-embed"

/** Where each uploaded file is used on the website, keyed by its public address. */
export async function mediaUsage(supabase: SupabaseClient) {
  const [docs, leaders, categories, news, events, newsBodies, eventBodies, partners] = await Promise.all([
    supabase.from("documents").select("id, title, file_url").not("file_url", "is", null),
    supabase.from("leaders").select("id, name, photo_url").not("photo_url", "is", null),
    supabase.from("membership_categories").select("name, photo").not("photo", "is", null),
    supabase.from("news").select("id, title, image_url").not("image_url", "is", null),
    supabase.from("events").select("id, title, image_url").not("image_url", "is", null),
    // Photos and clips placed inside story and event text (drafts and archived too).
    supabase.from("news").select("id, title, body").like("body", "%/storage/v1/object/public/%"),
    supabase.from("events").select("id, title, body").like("body", "%/storage/v1/object/public/%"),
    supabase.from("partners").select("short_name, logo").not("logo", "is", null),
  ])
  // A failed lookup must never make a file in use look unused: give up instead (clean-up then skips).
  const failed = [docs, leaders, categories, news, events, newsBodies, eventBodies, partners].find((r) => r.error)
  if (failed?.error) throw new Error(`Could not check where files are used: ${failed.error.message}`)
  const map = new Map<string, { label: string; href: string }[]>()
  const add = (url: string | null, label: string, href: string) => {
    if (!url || url in photos) return
    map.set(url, [...(map.get(url) ?? []), { label, href }])
  }
  for (const d of docs.data ?? []) add(d.file_url, `CBA library: ${d.title}`, `/admin/documents/${d.id}`)
  for (const l of leaders.data ?? []) add(l.photo_url, `Leadership: ${l.name}`, `/admin/leadership/${l.id}`)
  for (const c of categories.data ?? []) add(c.photo, `Membership fees: ${c.name}`, "/admin/membership-fees")
  for (const p of partners.data ?? []) add(p.logo, `Partners: ${p.short_name}`, "/admin/partners")
  for (const n of news.data ?? []) add(n.image_url, `News: ${n.title}`, `/admin/news/${n.id}`)
  for (const e of events.data ?? []) add(e.image_url, `Events: ${e.title}`, `/admin/events/${e.id}`)
  for (const n of newsBodies.data ?? []) for (const u of bodyFileUrls(n.body)) add(u, `News text: ${n.title}`, `/admin/news/${n.id}`)
  for (const e of eventBodies.data ?? []) for (const u of bodyFileUrls(e.body)) add(u, `Events text: ${e.title}`, `/admin/events/${e.id}`)
  return map
}

/** An uploaded file's bucket and path from its public address, or null for anything else. */
export function storageRef(url: string | null | undefined): { bucket: "documents" | "images" | "videos"; path: string } | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "")
  if (!url || !base) return null
  const m = url.match(/^(.+)\/storage\/v1\/object\/public\/(documents|images|videos)\/(.+)$/)
  if (!m || m[1] !== base) return null
  const path = decodeURIComponent(m[3])
  if (path.includes("..")) return null
  return { bucket: m[2] as "documents" | "images" | "videos", path }
}

/**
 * After a file is removed or replaced on a page, or its entry is deleted:
 * deletes it from Supabase Storage, but only if nothing on the website still
 * uses it. Archiving or unpublishing never calls this, so those keep files.
 * Never fails the save that triggered it; returns how many files went.
 */
export async function deleteUnusedFiles(urls: (string | null | undefined)[]): Promise<number> {
  const candidates = [...new Set(urls.filter((u): u is string => Boolean(storageRef(u))))]
  if (!candidates.length || !process.env.SUPABASE_SERVICE_ROLE_KEY) return 0
  try {
    const { serviceClient } = await import("@/lib/supabase/service")
    const service = serviceClient()
    // Checked across every row (drafts included), so a file shared by two pages stays.
    const usage = await mediaUsage(service)
    const unused = candidates.filter((u) => !usage.has(u)).map((u) => storageRef(u)!)
    let removed = 0
    for (const bucket of ["documents", "images", "videos"] as const) {
      const paths = unused.filter((r) => r.bucket === bucket).map((r) => r.path)
      if (!paths.length) continue
      const { data, error } = await service.storage.from(bucket).remove(paths)
      if (error) console.error(`Could not delete unused ${bucket}:`, error.message)
      else removed += data?.length ?? 0
    }
    return removed
  } catch (e) {
    console.error("File clean-up skipped:", e)
    return 0
  }
}
