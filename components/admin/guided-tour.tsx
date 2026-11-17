"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"
import { usePathname } from "next/navigation"
import { tourById, tourFor, type Target, type Tour } from "@/lib/admin/tours"
import { cn } from "@/lib/utils"
import { buttonClass } from "./ui"
import { Compass, X } from "./icons"

/**
 * Guided tours: the page dims, the part being explained is lit up, and a card
 * beside it says what it's for. Next / Back (or the arrow keys) move along;
 * Esc or × closes. Tours are written in lib/admin/tours.ts.
 *
 * Start one with startTour("story"), with a link ending in ?tour=story (the
 * Help page's Show me buttons), or with the "Show me around" button that
 * every page with a tour gets in its bottom corner.
 */

const EVENT = "ceaz-tour"

export function startTour(id: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: id }))
}

function visible(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  return r.width >= 2 && r.height >= 2 && r.right > 0 && r.left < window.innerWidth && getComputedStyle(el).visibility !== "hidden"
}

/** The element a step points at: the first matching one that's on screen (a control can exist twice, e.g. sidebar and phone bar). */
function resolve(target: Target | undefined): HTMLElement | null {
  if (!target) return null
  for (const c of document.querySelectorAll<HTMLElement>(target.css)) {
    if (target.text && !(c.textContent ?? "").trim().startsWith(target.text)) continue
    const el = target.closest ? (c.closest<HTMLElement>(target.closest) ?? c) : c
    if (visible(el)) return el
  }
  return null
}

type Box = { top: number; left: number; width: number; height: number }
const PAD = 6

const noop = () => () => {}

export function GuidedTourHost() {
  const pathname = usePathname()
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  const [started, setTour] = useState<Tour | null>(null)
  // A tour belongs to its page: moving to another page ends it.
  const tour = started && started.match(pathname) ? started : null
  const [index, setIndex] = useState(0)
  const [box, setBox] = useState<Box | null>(null)
  const [cardH, setCardH] = useState(220)
  const card = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const el = useRef<HTMLElement | null>(null)

  const close = useCallback(() => {
    setTour(null)
    setBox(null)
    el.current = null
    returnFocus.current?.focus?.()
  }, [])

  /** Go to step i, skipping (in the direction of travel) steps whose part isn't on screen. */
  const go = useCallback(
    (t: Tour, i: number, dir: 1 | -1) => {
      let j = i
      while (j >= 0 && j < t.steps.length) {
        const step = t.steps[j]
        const found = resolve(step.target)
        if (!step.target || found) {
          el.current = found
          if (found) {
            const r = found.getBoundingClientRect()
            const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
            const phone = window.innerWidth < 640
            // On phones the card is a sheet along the bottom, so the part must sit in the top half.
            const bottomLimit = phone ? window.innerHeight * 0.5 : window.innerHeight - 24
            const fits = r.top >= 64 && r.bottom <= bottomLimit
            if (!fits) {
              if (phone) window.scrollBy({ top: r.top - 80, behavior: smooth ? "smooth" : "auto" })
              else found.scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" })
            }
          }
          setIndex(j)
          return
        }
        j += dir
      }
      if (dir === 1) close()
    },
    [close],
  )

  const begin = useCallback(
    (t: Tour) => {
      returnFocus.current = document.activeElement as HTMLElement | null
      // Only the steps whose part is on this screen (for this person), so "Step 2 of 6" adds up.
      const start = () => {
        const shown = { ...t, steps: t.steps.filter((s) => !s.target || resolve(s.target)) }
        setTour(shown)
        go(shown, 0, 1)
      }
      if (!t.steps.some((s) => s.target) || t.steps.some((s) => s.target && resolve(s.target))) return start()
      // The page may still be drawing: give it up to two seconds.
      const started = Date.now()
      const wait = setInterval(() => {
        if (t.steps.some((s) => s.target && resolve(s.target)) || Date.now() - started > 2000) {
          clearInterval(wait)
          start()
        }
      }, 150)
    },
    [go],
  )

  // startTour(...) from anywhere.
  useEffect(() => {
    const onStart = (e: Event) => {
      const t = tourById(String((e as CustomEvent).detail))
      if (t) begin(t)
    }
    window.addEventListener(EVENT, onStart)
    return () => window.removeEventListener(EVENT, onStart)
  }, [begin])

  // A link ending in ?tour=… (from the Help page) starts that tour once the page is open.
  useEffect(() => {
    const id = new URL(window.location.href).searchParams.get("tour")
    const t = id ? tourById(id) : undefined
    if (!t) return
    const timer = setTimeout(() => {
      // Tidy the address once the tour starts, so reloading doesn't start it again.
      const url = new URL(window.location.href)
      url.searchParams.delete("tour")
      window.history.replaceState(window.history.state, "", url)
      begin(t)
    }, 300)
    return () => clearTimeout(timer)
  }, [pathname, begin])

  // Follow the highlighted part as the page scrolls or resizes.
  useEffect(() => {
    if (!tour) return
    let frame = 0
    const tick = () => {
      const node = el.current
      if (node) {
        const r = node.getBoundingClientRect()
        setBox((b) =>
          b && Math.abs(b.top - r.top) < 0.5 && Math.abs(b.left - r.left) < 0.5 && b.width === r.width && b.height === r.height
            ? b
            : { top: r.top, left: r.left, width: r.width, height: r.height },
        )
      } else setBox(null)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [tour, index])

  // Keyboard: arrows move, Esc closes.
  useEffect(() => {
    if (!tour) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        close()
      } else if (e.key === "ArrowRight") go(tour, index + 1, 1)
      else if (e.key === "ArrowLeft" && index > 0) go(tour, index - 1, -1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [tour, index, go, close])

  useLayoutEffect(() => {
    if (!tour) return
    const h = card.current?.offsetHeight
    if (h && Math.abs(h - cardH) > 1) setCardH(h)
    next.current?.focus({ preventScroll: true })
  }, [tour, index, cardH])

  const pageTour = tourFor(pathname)
  if (!mounted) return null

  if (!tour) {
    if (!pageTour) return null
    return (
      <button
        type="button"
        onClick={() => begin(pageTour)}
        className="fixed right-4 bottom-4 z-30 inline-flex min-h-10 pointer-coarse:min-h-11 items-center gap-2 rounded-full border border-ws-line bg-ws-page px-4 text-sm font-medium text-ws-ink shadow-[0_2px_8px_rgb(0_0_0/0.08),0_12px_32px_-12px_rgb(0_0_0/0.25)] hover:bg-ws-hover"
      >
        <Compass className="h-[18px] w-[18px] text-primary" aria-hidden />
        Show me around<span className="sr-only">: a tour of {pageTour.label}</span>
      </button>
    )
  }

  const step = tour.steps[index]
  const total = tour.steps.length
  const vw = window.innerWidth
  const vh = window.innerHeight
  const phone = vw < 640
  const width = Math.min(360, vw - 24)

  // Card beside the lit-up part: to its right if it's a narrow column, else below it if there's room, else above.
  let cardStyle: React.CSSProperties
  if (phone) cardStyle = { left: 12, right: 12, bottom: 12 }
  else if (!box) cardStyle = { left: (vw - width) / 2, top: Math.max(24, (vh - cardH) / 2), width }
  else if (box.width < vw / 3 && box.left + box.width + PAD + 16 + width <= vw - 12) {
    // A narrow part such as the sidebar: the card goes beside it, not over its neighbours.
    const top = Math.min(Math.max(12, box.top - PAD), vh - cardH - 12)
    cardStyle = { left: box.left + box.width + PAD + 16, top, width }
  } else {
    const left = Math.min(Math.max(12, box.left), vw - width - 12)
    const below = box.top + box.height + PAD + 12
    const above = box.top - PAD - 12 - cardH
    const top = below + cardH <= vh - 12 ? below : above >= 12 ? above : Math.max(12, vh - cardH - 12)
    cardStyle = { left, top, width }
  }

  return createPortal(
    <div className="ws fixed inset-0 z-[70]">
      {/* Blocks clicks on the page while the tour is open. */}
      <div className={cn("absolute inset-0", !box && "bg-black/50")} aria-hidden />
      {box && (
        <div
          aria-hidden
          className="pointer-events-none absolute rounded-lg ring-2 ring-white/90 transition-[top,left,width,height] duration-200 ease-out motion-reduce:transition-none"
          style={{
            top: box.top - PAD,
            left: box.left - PAD,
            width: box.width + PAD * 2,
            height: box.height + PAD * 2,
            boxShadow: "0 0 0 9999px rgb(20 12 10 / 0.55)",
          }}
        />
      )}
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-step-title"
        aria-describedby="tour-step-body"
        className="absolute rounded-xl border border-ws-line bg-ws-page p-5 text-ws-ink shadow-[0_2px_6px_rgb(0_0_0/0.08),0_24px_48px_-16px_rgb(0_0_0/0.45)]"
        style={cardStyle}
      >
        <div className="mb-1 flex items-start justify-between gap-3">
          <p className="text-[13px] font-medium text-ws-muted tabular-nums" aria-live="polite">
            Step {index + 1} of {total}
          </p>
          <button
            type="button"
            onClick={close}
            className="-mt-1.5 -mr-2 inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-ink"
          >
            <X className="h-4 w-4" aria-hidden />
            <span className="sr-only">Close the tour</span>
          </button>
        </div>
        <h2 id="tour-step-title" className="text-[17px] font-semibold leading-snug text-balance">
          {step.title}
        </h2>
        <p id="tour-step-body" className="mt-1.5 text-[15px] leading-relaxed text-ws-ink/85 text-pretty">
          {step.body}
        </p>
        <div className="mt-4 flex items-center gap-2">
          <div className="flex gap-1" aria-hidden>
            {tour.steps.map((_, i) => (
              <span key={i} className={cn("h-1.5 rounded-full transition-all duration-200", i === index ? "w-4 bg-primary" : "w-1.5 bg-ws-line-strong")} />
            ))}
          </div>
          <div className="ml-auto flex gap-2">
            {index > 0 && (
              <button type="button" onClick={() => go(tour, index - 1, -1)} className={buttonClass("quiet")}>
                Back
              </button>
            )}
            <button ref={next} type="button" onClick={() => go(tour, index + 1, 1)} className={buttonClass("primary", "min-w-20")}>
              {index === total - 1 ? "Done" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
