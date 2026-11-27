"use client"

import { useEffect, useRef, useState } from "react"
import type { Photo as PhotoData } from "@/content/images"
import { cn } from "@/lib/utils"
import { Photo } from "./photo"
import { ArrowLeft, ArrowRight, Pause, Play } from "./icons"

export type CoverageSlide = { photo: PhotoData; word: string; title: string; body: string }

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]"

/**
 * The kinds of business the catering agreement covers, as a full-width stage.
 *
 * Modelled on the "Image carousel from M2MBlue" on Awwwards: a dark band with a
 * huge faint word behind the subject, the subject centred over a soft oval
 * shadow, a centred uppercase title, a short line and one call to action, and
 * arrows at the far edges beside thin accent bars. Here in CEAZ's own colours:
 * the deep maroon of the footer, ochre accents, Figtree.
 *
 * - Moves on its own every `interval` ms; pauses on hover, keyboard focus, a
 *   hidden tab or the pause control (anything that moves for more than 5 s must
 *   be stoppable: WCAG 2.2.2). Never moves with reduced motion.
 * - Arrows, arrow keys and swipe move it by hand.
 * - Slides are stacked in one cell, so nothing can widen the page.
 */
export function CoverageCarousel({
  slides,
  label,
  cta,
  heading,
  interval = 6000,
}: {
  slides: CoverageSlide[]
  label: string
  /** The page's breadcrumb and title, shown at the top of the band so the page opens as one dark stage. */
  heading?: React.ReactNode
  /** The one call to action under the text, e.g. a link to the checklist. */
  cta?: { href: string; label: string }
  interval?: number
}) {
  const [index, setIndex] = useState(0)
  const [stopped, setStopped] = useState(false)
  const [held, setHeld] = useState(false)
  const [reduced, setReduced] = useState(false)
  const root = useRef<HTMLElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const n = slides.length

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  const playing = !stopped && !held && !reduced
  useEffect(() => {
    if (!playing) return
    const id = window.setTimeout(() => {
      if (document.visibilityState === "visible") setIndex((i) => (i + 1) % n)
    }, interval)
    return () => window.clearTimeout(id)
  }, [playing, interval, n, index])

  const go = (i: number) => setIndex(((i % n) + n) % n)
  const current = slides[index]

  const arrow = (dir: -1 | 1) => (
    <button
      type="button"
      onClick={() => go(index + dir)}
      aria-label={dir < 0 ? "Previous photo" : "Next photo"}
      className={cn(
        "group flex h-14 items-center gap-4 text-inverse-foreground",
        dir > 0 && "flex-row-reverse",
      )}
    >
      {/* The thin accent bar at the edge, as in the reference. */}
      <span aria-hidden className="h-12 w-0.5 bg-brand-accent transition-[height] duration-300 group-hover:h-14" />
      {dir < 0 ? (
        <ArrowLeft aria-hidden className={cn("h-6 w-6 transition-transform duration-300 group-hover:-translate-x-1", EASE)} />
      ) : (
        <ArrowRight aria-hidden className={cn("h-6 w-6 transition-transform duration-300 group-hover:translate-x-1", EASE)} />
      )}
    </button>
  )

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label={label}
      className={cn(
        "inverse relative overflow-hidden bg-inverse-deep px-6 pb-16 text-inverse-foreground lg:px-8 lg:pb-24",
        heading ? "pt-28 lg:pt-36" : "pt-14 lg:pt-20",
      )}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node | null)) setHeld(false)
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1)
        if (e.key === "ArrowLeft") go(index - 1)
      }}
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        const t = touch.current
        touch.current = null
        if (!t) return
        const dx = e.changedTouches[0].clientX - t.x
        const dy = e.changedTouches[0].clientY - t.y
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1))
      }}
    >
      <div className="relative mx-auto max-w-7xl">
        {heading && <div className="relative z-10 mb-10 lg:mb-6">{heading}</div>}
        {/* The huge faint word behind the photo. */}
        <div className="relative">
        <p
          key={`word-${index}`}
          aria-hidden
          // Long words ("Conferences", "Restaurants") shrink to fit a phone's width; short ones stay at 19vw.
          style={{ "--cc-len": current.word.length } as React.CSSProperties}
          className="cc-word pointer-events-none absolute inset-x-0 top-0 text-center text-[min(19vw,calc(128vw/var(--cc-len)))] leading-[0.8] font-bold tracking-[-0.03em] text-white/[0.07] uppercase select-none lg:text-[11rem]"
        >
          {current.word}
        </p>

        {/* The stage: photos stacked in one cell, the arrows at the far edges on larger screens. */}
        <div className="relative pt-[9vw] lg:pt-24">
          <div className="absolute inset-y-0 left-0 z-10 hidden items-center sm:flex">{arrow(-1)}</div>
          <div className="absolute inset-y-0 right-0 z-10 hidden items-center sm:flex">{arrow(1)}</div>

          <div className="relative mx-auto w-full sm:w-[76%] lg:w-[62%]">
            <div className="grid">
              {slides.map((s, i) => {
                const active = i === index
                return (
                  <div
                    key={s.title}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${i + 1} of ${n}: ${s.title}`}
                    aria-hidden={!active}
                    className={cn(
                      "relative [grid-area:1/1] transition-[opacity,transform] duration-[900ms] motion-reduce:transition-none",
                      EASE,
                      active ? "z-[1] opacity-100" : "opacity-0",
                      !active && (i < index ? "-translate-x-[6%] scale-[0.96]" : "translate-x-[6%] scale-[0.96]"),
                    )}
                  >
                    <Photo
                      photo={s.photo}
                      className="aspect-[16/10] w-full rounded-xl"
                      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 76vw, 800px"
                      priority={i === 0}
                    />
                  </div>
                )
              })}
            </div>
            {/* The soft oval shadow the subject sits on. */}
            <div aria-hidden className="mx-auto -mt-3 h-10 w-[78%] rounded-[50%] bg-black/55 blur-2xl" />
            {!reduced && (
              <button
                type="button"
                onClick={() => setStopped((v) => !v)}
                aria-label={stopped ? "Play the photos" : "Pause the photos"}
                className="absolute top-3 right-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/65"
              >
                {stopped ? <Play aria-hidden weight="fill" className="h-4 w-4" /> : <Pause aria-hidden weight="fill" className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>

        </div>

        {/* Centred title, one line, one call to action. */}
        <div key={`text-${index}`} className="cc-caption mx-auto mt-4 max-w-2xl text-center" aria-live={playing ? "off" : "polite"}>
          <p className="text-2xl font-semibold tracking-[0.08em] text-white uppercase lg:text-3xl">{current.title}</p>
          <p className="mx-auto mt-4 max-w-[52ch] text-[17px] leading-relaxed text-inverse-muted">{current.body}</p>
        </div>
        {cta && (
          <div className="mt-8 flex justify-center">
            <a
              href={cta.href}
              className="inline-flex min-h-12 items-center justify-center rounded-md bg-white px-7 text-[15px] font-semibold tracking-[0.06em] text-primary uppercase transition-colors hover:bg-tint"
            >
              {cta.label}
            </a>
          </div>
        )}

        {/* Phones: the arrows sit together under the text. */}
        <div className="mt-8 flex items-center justify-center gap-10 sm:hidden">
          {arrow(-1)}
          <span aria-hidden className="text-sm tabular-nums text-inverse-muted">
            {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          {arrow(1)}
        </div>
      </div>
    </section>
  )
}
