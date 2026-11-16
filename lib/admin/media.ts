import "server-only"
import type { SupabaseClient } from "@supabase/supabase-js"
import { photos } from "@/content/images"

export type MediaFile = {
  bucket: "documents" | "images"
  path: string
  name: string
  url: string
  size: number
  type: string
  uploadedAt: string
  usedBy: { label: string; href: string }[]
}

/** Where each uploaded file is used on the website, keyed by its public address. */
export async function mediaUsage(supabase: SupabaseClient) {
  const [docs, leaders, categories] = await Promise.all([
    supabase.from("documents").select("id, title, file_url").not("file_url", "is", null),
    supabase.from("leaders").select("id, name, photo_url").not("photo_url", "is", null),
    supabase.from("membership_categories").select("name, photo").not("photo", "is", null),
  ])
  const map = new Map<string, { label: string; href: string }[]>()
  const add = (url: string | null, label: string, href: string) => {
    if (!url || url in photos) return
    map.set(url, [...(map.get(url) ?? []), { label, href }])
  }
  for (const d of docs.data ?? []) add(d.file_url, `CBA library: ${d.title}`, `/admin/documents/${d.id}`)
  for (const l of leaders.data ?? []) add(l.photo_url, `Leadership: ${l.name}`, `/admin/leadership/${l.id}`)
  for (const c of categories.data ?? []) add(c.photo, `Membership fees: ${c.name}`, "/admin/membership-fees")
  return map
}

/** Every uploaded PDF and photo, newest first, with where each is used. */
export async function listMedia(supabase: SupabaseClient): Promise<MediaFile[]> {
  const usage = await mediaUsage(supabase)
  const out: MediaFile[] = []
  for (const bucket of ["documents", "images"] as const) {
    const store = supabase.storage.from(bucket)
    const { data: top } = await store.list("", { limit: 1000, sortBy: { column: "name", order: "desc" } })
    // Uploads sit in one folder per day (2026-11-16/…); a few may sit at the top.
    const folders = (top ?? []).filter((e) => e.id === null).map((e) => e.name)
    const entries = [
      ...(top ?? []).filter((e) => e.id !== null).map((e) => ({ ...e, path: e.name })),
      ...(
        await Promise.all(
          folders.map(async (f) => ((await store.list(f, { limit: 1000 })).data ?? []).filter((e) => e.id !== null).map((e) => ({ ...e, path: `${f}/${e.name}` }))),
        )
      ).flat(),
    ]
    for (const e of entries) {
      if (e.name === ".emptyFolderPlaceholder") continue
      const url = store.getPublicUrl(e.path).data.publicUrl
      out.push({
        bucket,
        path: e.path,
        name: decodeURIComponent(e.name),
        url,
        size: Number(e.metadata?.size ?? 0),
        type: String(e.metadata?.mimetype ?? (bucket === "documents" ? "application/pdf" : "image/jpeg")),
        uploadedAt: e.created_at ?? e.updated_at ?? "",
        usedBy: usage.get(url) ?? [],
      })
    }
  }
  return out.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
}

/** An uploaded file's bucket and path from its public address, or null for anything else. */
export function storageRef(url: string | null | undefined): { bucket: "documents" | "images"; path: string } | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "")
  if (!url || !base) return null
  const m = url.match(/^(.+)\/storage\/v1\/object\/public\/(documents|images)\/(.+)$/)
  if (!m || m[1] !== base) return null
  const path = decodeURIComponent(m[3])
  if (path.includes("..")) return null
  return { bucket: m[2] as "documents" | "images", path }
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
    for (const bucket of ["documents", "images"] as const) {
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
