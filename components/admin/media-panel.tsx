"use client"

import { useId, useState } from "react"
import { createUpload } from "@/app/admin/actions"
import { VIDEO_MAX_BYTES, classifyMedia } from "@/lib/media-embed"
import type { MediaItem } from "@/lib/admin/rich-text"
import { CircleNotch, UploadSimple, X } from "./icons"

/** Uploads one file straight to Supabase Storage and returns its public address. */
export async function uploadFile(
  bucket: "documents" | "images" | "videos",
  file: File,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const ticket = await createUpload({ bucket, name: file.name, type: file.type, size: file.size })
  if (!ticket.ok || !ticket.uploadUrl || !ticket.publicUrl) return { ok: false, error: ticket.ok ? "Upload could not start." : ticket.error }
  const res = await fetch(ticket.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file })
  if (!res.ok) return { ok: false, error: "The upload failed. Check your connection and try again." }
  return { ok: true, url: ticket.publicUrl }
}


/**
 * "Photos" / "Video" panel under the body toolbar. Photos: choose one or more
 * (several at once become a gallery). Video: paste a YouTube or Facebook link,
 * or upload a short MP4 clip. The editor shows each as a card in the text.
 */
export function MediaPanel({
  kind,
  onInsert,
  onClose,
}: {
  kind: "photos" | "video"
  /** The new photos (several = a gallery) or the one video, each with its caption. */
  onInsert: (items: MediaItem[]) => void
  onClose: () => void
}) {
  const id = useId()
  const [caption, setCaption] = useState("")
  const [link, setLink] = useState("")
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function addPhotos(files: File[]) {
    setError(null)
    const urls: string[] = []
    for (const [i, file] of files.entries()) {
      setBusy(files.length > 1 ? `Uploading photo ${i + 1} of ${files.length}…` : "Uploading photo…")
      const result = await uploadFile("images", file)
      if (!result.ok) {
        setBusy(null)
        setError(`${file.name}: ${result.error}`)
        if (urls.length) onInsert(urls.map((u, j) => ({ src: u, caption: j === 0 ? caption : "" })))
        return
      }
      urls.push(result.url)
    }
    setBusy(null)
    // One line per photo with no empty line between: shown as a gallery. The caption goes on the first.
    onInsert(urls.map((u, j) => ({ src: u, caption: j === 0 ? caption : "" })))
  }

  async function addClip(file: File) {
    setError(null)
    if (file.type !== "video/mp4") return setError("Choose an MP4 video. Most phones can save or share clips as MP4.")
    if (file.size > VIDEO_MAX_BYTES) return setError("This clip is over 50 MB. Shorten it, or upload it to YouTube and paste the link.")
    setBusy("Uploading video… keep this page open.")
    const result = await uploadFile("videos", file)
    setBusy(null)
    if (!result.ok) return setError(result.error)
    onInsert([{ src: result.url, caption }])
  }

  function addLink() {
    const media = classifyMedia(link)
    if (!media || (media.kind !== "youtube" && media.kind !== "facebook")) {
      setError("Paste the link to a YouTube or Facebook video, e.g. https://www.youtube.com/watch?v=…")
      return
    }
    onInsert([{ src: media.href, caption }])
  }

  const fileButton =
    "inline-flex h-9 pointer-coarse:h-11 cursor-pointer items-center gap-1.5 rounded-md border border-ws-line bg-ws-page px-3 text-sm font-medium hover:bg-ws-hover has-[:focus-visible]:outline-2 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50"

  return (
    <div
      role="group"
      aria-labelledby={`${id}-title`}
      className="mb-4 rounded-lg border border-ws-line bg-ws-side p-4"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p id={`${id}-title`} className="text-[15px] font-semibold text-ws-ink">
            {kind === "photos" ? "Add photos" : "Add a video"}
          </p>
          <p className="mt-0.5 text-sm text-ws-muted">
            {kind === "photos"
              ? "Goes where your cursor was. Choose several photos at once to show them as a gallery."
              : "Goes where your cursor was. Paste a YouTube or Facebook link, or upload a short MP4 clip."}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 shrink-0 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-ink"
        >
          <X className="h-4 w-4" aria-hidden />
          <span className="sr-only">Close</span>
        </button>
      </div>

      <label htmlFor={`${id}-caption`} className="mb-1 block text-sm font-medium text-ws-ink">
        Caption <span className="font-normal text-ws-muted">(optional)</span>
      </label>
      <input
        id={`${id}-caption`}
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        maxLength={300}
        placeholder={kind === "photos" ? "What the photo shows" : "What the video is about"}
        className="mb-4 block h-9 pointer-coarse:h-11 w-full rounded-md border border-ws-line bg-ws-page px-2.5 text-[15px] outline-none focus:shadow-[0_0_0_3px_rgb(95_4_3/0.12)]"
      />

      {kind === "photos" ? (
        <label className={fileButton}>
          {busy ? <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> : <UploadSimple className="h-4 w-4" aria-hidden />}
          {busy ?? "Choose photos"}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={Boolean(busy)}
            className="sr-only"
            onChange={(e) => {
              const files = [...(e.target.files ?? [])]
              e.target.value = ""
              if (files.length) void addPhotos(files)
            }}
          />
        </label>
      ) : (
        <div className="space-y-4">
          <div>
            <label htmlFor={`${id}-link`} className="mb-1 block text-sm font-medium text-ws-ink">
              YouTube or Facebook link
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id={`${id}-link`}
                type="url"
                inputMode="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addLink()
                  }
                }}
                placeholder="https://www.youtube.com/watch?v=…"
                className="block h-9 pointer-coarse:h-11 min-w-0 flex-1 basis-60 rounded-md border border-ws-line bg-ws-page px-2.5 text-[15px] outline-none focus:shadow-[0_0_0_3px_rgb(95_4_3/0.12)]"
              />
              <button
                type="button"
                onClick={addLink}
                disabled={!link.trim() || Boolean(busy)}
                className="inline-flex h-9 pointer-coarse:h-11 items-center rounded-md bg-primary px-3 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
              >
                Add video link
              </button>
            </div>
          </div>
          <div>
            <p className="mb-1 text-sm font-medium text-ws-ink">Or upload a clip</p>
            <label className={fileButton}>
              {busy ? <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> : <UploadSimple className="h-4 w-4" aria-hidden />}
              {busy ?? "Upload MP4 (up to 50 MB)"}
              <input
                type="file"
                accept="video/mp4"
                disabled={Boolean(busy)}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ""
                  if (file) void addClip(file)
                }}
              />
            </label>
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-ws-danger">
          {error}
        </p>
      )}
      <p className="sr-only" role="status">
        {busy ?? ""}
      </p>
    </div>
  )
}
