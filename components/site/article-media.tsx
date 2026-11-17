"use client"

import Image from "next/image"
import { useRef, useState } from "react"
import type { Media } from "@/lib/media-embed"
import { useConsent } from "@/lib/consent"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight, Facebook, X } from "./icons"

/**
 * Photos and videos placed inside a story (see lib/media-embed.ts). Rendered
 * by components/site/markdown.tsx for each paragraph that holds only media.
 */

export type MediaItem = { media: Media; caption: string }

function Caption({ children }: { children: React.ReactNode }) {
  if (!children) return null
  return <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">{children}</figcaption>
}

/** One photo or video with its caption. */
export function MediaFigure({ item }: { item: MediaItem }) {
  const { media, caption } = item
  return (
    <figure className="my-10">
      {media.kind === "image" && (
        <Image
          src={media.src}
          alt={caption}
          width={1600}
          height={1067}
          sizes="(max-width: 768px) 100vw, 720px"
          className="mx-auto h-auto max-h-[75vh] w-auto max-w-full rounded-lg bg-tint"
        />
      )}
      {media.kind === "video" && (
        <video
          controls
          preload="metadata"
          playsInline
          src={media.src}
          aria-label={caption || "Video"}
          className="aspect-video w-full rounded-lg bg-black"
        />
      )}
      {media.kind === "youtube" && (
        <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
          <iframe
            src={media.embed}
            title={caption || "YouTube video"}
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      )}
      {media.kind === "facebook" && <FacebookVideo media={media} caption={caption} />}
      <Caption>{caption}</Caption>
    </figure>
  )
}

/** Facebook videos set Facebook cookies, so they load only after consent (or "just this once"). */
function FacebookVideo({ media, caption }: { media: Extract<Media, { kind: "facebook" }>; caption: string }) {
  const consent = useConsent()
  const [once, setOnce] = useState(false)
  if (consent === "accepted" || once) {
    return (
      <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
        <iframe
          src={media.embed}
          title={caption || "Facebook video"}
          loading="lazy"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    )
  }
  return (
    <div className="flex aspect-video flex-col items-start justify-center gap-3 rounded-lg border border-border bg-card p-6 sm:p-8">
      <Facebook aria-hidden className="h-8 w-8 text-primary" />
      <p className="text-lg font-semibold">Facebook video</p>
      <p className="max-w-[46ch] text-sm leading-relaxed text-muted-foreground">
        Playing it here lets Facebook set cookies on your device. Accept optional cookies in the banner, or load it just
        this once.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setOnce(true)}
          className="inline-flex min-h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          Show video
        </button>
        <a
          href={media.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-md border border-border px-5 text-sm font-semibold hover:bg-muted"
        >
          Watch on Facebook<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  )
}

/** Several photos in a grid; each opens larger in a viewer with previous / next. */
export function MediaGallery({ items }: { items: MediaItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const photos = items.filter((i): i is MediaItem & { media: { kind: "image"; src: string } } => i.media.kind === "image")
  const caption = photos.find((p) => p.caption)?.caption ?? ""
  const current = photos[index]
  const open = (i: number) => {
    setIndex(i)
    dialog.current?.showModal()
  }
  const step = (d: number) => setIndex((i) => (i + d + photos.length) % photos.length)

  return (
    <figure className="my-10">
      <ul
        className={cn(
          "m-0 grid list-none grid-cols-2 gap-2 space-y-0 p-0",
          photos.length !== 2 && photos.length !== 4 && "sm:grid-cols-3",
        )}
      >
        {photos.map((p, i) => (
          <li key={p.media.src + i}>
            <button
              type="button"
              onClick={() => open(i)}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-md bg-tint focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Image
                src={p.media.src}
                alt={p.caption}
                fill
                sizes="(max-width: 640px) 50vw, 360px"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span className="sr-only">
                Open photo {i + 1} of {photos.length}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Caption>
        {caption}
        {caption ? " " : ""}
        <span className="text-muted-foreground/80">({photos.length} photos)</span>
      </Caption>

      <dialog
        ref={dialog}
        aria-label="Photo viewer"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1)
          if (e.key === "ArrowLeft") step(-1)
        }}
        className="m-auto h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-black/85"
      >
        {current && (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-4 sm:p-8">
            <div className="relative h-[75vh] w-full max-w-5xl">
              <Image src={current.media.src} alt={current.caption} fill sizes="100vw" className="object-contain" />
            </div>
            <p className="max-w-3xl text-center text-sm text-white/85">
              {current.caption && `${current.caption} · `}
              {index + 1} of {photos.length}
            </p>
            <div className="flex gap-2">
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className="inline-flex min-h-11 items-center gap-1 rounded-md bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20"
                >
                  <ChevronLeft aria-hidden className="h-4 w-4" /> Previous
                </button>
              )}
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="inline-flex min-h-11 items-center gap-1 rounded-md bg-white px-4 text-sm font-semibold text-foreground hover:bg-white/90"
              >
                <X aria-hidden className="h-4 w-4" /> Close
              </button>
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="inline-flex min-h-11 items-center gap-1 rounded-md bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20"
                >
                  Next <ChevronRight aria-hidden className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </dialog>
    </figure>
  )
}
