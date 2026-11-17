/**
 * Photos and videos inside a story body. In the editor they are written as
 * Markdown images, one per line: `![Caption](address)`. Several photo lines
 * in a row (no empty line between) show as a gallery.
 *
 * Only these addresses are ever shown; anything else is ignored:
 *  - photos uploaded in the dashboard (Supabase "images" bucket) or the site's /images/…
 *  - MP4 clips uploaded in the dashboard (Supabase "videos" bucket)
 *  - YouTube videos (played from youtube-nocookie.com)
 *  - Facebook videos (loaded only after cookie consent)
 *
 * Shared by the server (rendering, file clean-up) and the dashboard, so no server imports.
 */

export type Media =
  | { kind: "image"; src: string }
  | { kind: "video"; src: string }
  | { kind: "youtube"; id: string; embed: string; href: string }
  | { kind: "facebook"; href: string; embed: string }

export const VIDEO_MAX_BYTES = 50 * 1024 * 1024

function storageBase() {
  return `${(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "")}/storage/v1/object/public/`
}

const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtube-nocookie.com"])
const FACEBOOK_HOSTS = new Set(["facebook.com", "www.facebook.com", "m.facebook.com", "web.facebook.com", "fb.watch"])

function youtubeId(u: URL): string | null {
  if (u.hostname === "youtu.be") return u.pathname.slice(1).split("/")[0] || null
  if (u.pathname === "/watch") return u.searchParams.get("v")
  const m = u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?#]+)/)
  return m?.[1] ?? null
}

/** What an address in a story body is, or null if it isn't allowed. */
export function classifyMedia(raw: string): Media | null {
  const src = raw.trim()
  const base = storageBase()
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && src.startsWith(base)) {
    const rest = src.slice(base.length)
    if (rest.includes("..")) return null
    if (/^images\/[^\s]+\.(jpe?g|png|webp)$/i.test(rest)) return { kind: "image", src }
    if (/^videos\/[^\s]+\.mp4$/i.test(rest)) return { kind: "video", src }
    return null
  }
  if (/^\/images\/[\w./-]+\.(jpe?g|png|webp)$/i.test(src) && !src.includes("..")) return { kind: "image", src }

  let u: URL
  try {
    u = new URL(src)
  } catch {
    return null
  }
  if (u.protocol !== "https:") return null
  if (YOUTUBE_HOSTS.has(u.hostname)) {
    const id = youtubeId(u)
    if (!id || !/^[\w-]{11}$/.test(id)) return null
    return {
      kind: "youtube",
      id,
      embed: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
      href: `https://www.youtube.com/watch?v=${id}`,
    }
  }
  if (FACEBOOK_HOSTS.has(u.hostname)) {
    const isVideo = u.hostname === "fb.watch" || /\/(videos|reel|watch)\b/.test(u.pathname) || u.searchParams.has("v")
    if (!isVideo) return null
    const href = u.toString()
    return {
      kind: "facebook",
      href,
      embed:
        "https://www.facebook.com/plugins/video.php?" +
        new URLSearchParams({ href, show_text: "false", width: "720" }).toString(),
    }
  }
  return null
}

/** Uploaded files (photos, clips, PDFs) a body uses, so clean-up never deletes them. */
export function bodyFileUrls(md: string | null | undefined): string[] {
  if (!md || !process.env.NEXT_PUBLIC_SUPABASE_URL) return []
  const escaped = storageBase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const re = new RegExp(`${escaped}(?:images|videos|documents)/[^\\s)"'<>]+`, "g")
  return [...new Set(md.match(re) ?? [])]
}

/** One body line for a photo or video, with the caption made safe for Markdown. */
export function mediaLine(src: string, caption: string) {
  const alt = caption.replace(/[[\]\n]/g, " ").replace(/\s+/g, " ").trim()
  return `![${alt}](${src})`
}
