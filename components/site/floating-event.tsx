"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import type { EventItem } from "@/content/schema"
import { formatDate } from "@/lib/format"
import { EventVisual, eventTypeStyle } from "./event-advert"
import { ArrowRight, ChevronDown, X } from "./icons"
import { Text } from "./text"

const STATE_KEY = "ceaz_event_card"
type State = "open" | "pill" | "hidden"

/** "10 Dec", for the folded pill. */
function shortDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(iso + "T00:00:00Z"))
}

/**
 * The next event, floating in the bottom-right corner of the homepage, in the
 * spirit of a studio's "available" badge: a rounded card with a "Next event"
 * badge, the event's photo (or branded panel), the title, when and where, and a
 * pill button to the event.
 *
 * - Starts open on large screens and folded into a small pill on tablets and
 *   phones, where an open card would cover too much. "Minimise" folds it; the
 *   pill opens it; the × beside the pill hides it for the browsing session.
 * - The page keeps room for it at the bottom (--fe-h, read by globals.css), so
 *   it never hides the footer or a focused link.
 * - Hidden while the intro plays, while the cookie banner (same corner) or the
 *   mobile menu is open, and while someone types in a field (phone keyboards).
 * - Rendered after the page content, so screen readers and keyboards reach the
 *   page first.
 */
export function FloatingEvent({ item, more = 0 }: { item: EventItem; more?: number }) {
  const box = useRef<HTMLElement>(null)
  const key = `${STATE_KEY}:${item.slug}`

  const apply = (state: State) => {
    const el = box.current
    if (!el) return
    el.dataset.state = state
    el.hidden = state === "hidden"
  }

  const set = (state: State) => {
    if (box.current) delete box.current.dataset.autoFolded
    apply(state)
    try {
      sessionStorage.setItem(key, state)
    } catch {}
    const el = box.current
    if (state === "hidden") document.getElementById("main")?.focus({ preventScroll: true })
    else el?.querySelector<HTMLElement>(state === "open" ? ".fe-close" : ".fe-pill")?.focus()
  }

  useEffect(() => {
    let state: State = window.matchMedia("(min-width: 1024px)").matches ? "open" : "pill"
    try {
      const saved = sessionStorage.getItem(key)
      if (saved === "open" || saved === "pill" || saved === "hidden") state = saved
    } catch {}
    apply(state)

    // Keep room at the bottom of the page for the card, whatever its size.
    const el = box.current
    if (!el) return
    const html = document.documentElement
    const ro = new ResizeObserver(() => {
      const h = el.hidden || getComputedStyle(el).display === "none" ? 0 : el.getBoundingClientRect().height
      html.style.setProperty("--fe-h", `${Math.ceil(h)}px`)
    })
    ro.observe(el)

    // While the footer is on screen, an open card folds to the pill (without saving that), so the
    // footer only needs room for the pill; it opens again when the visitor scrolls back up.
    const footer = document.getElementById("site-footer")
    const io = footer
      ? new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting && el.dataset.state === "open") {
            el.dataset.autoFolded = ""
            apply("pill")
          } else if (!entry.isIntersecting && el.dataset.autoFolded !== undefined) {
            delete el.dataset.autoFolded
            if (el.dataset.state === "pill") apply("open")
          }
        })
      : null
    if (footer) io?.observe(footer)
    return () => {
      ro.disconnect()
      io?.disconnect()
      html.style.removeProperty("--fe-h")
    }
  }, [key])

  const { label } = eventTypeStyle[item.type]
  const when = item.date ? formatDate(item.date) : null

  return (
    <aside ref={box} hidden aria-label="Next event" className="floating-event">
      {/* Folded: a pill like a studio's availability badge, with its own × beside it. */}
      <div className="fe-pill-row">
        <button type="button" onClick={() => set("open")} className="fe-pill">
          <span className="fe-dot" aria-hidden />
          <span aria-hidden>Next event</span>
          <span aria-hidden className="text-muted-foreground">·</span>
          <span aria-hidden className="text-muted-foreground">{item.date ? shortDate(item.date) : "Date TBC"}</span>
          <span className="sr-only">Show next event: {item.title}</span>
        </button>
        <button type="button" onClick={() => set("hidden")} className="fe-dismiss" aria-label="Hide next event for this session">
          <X aria-hidden className="h-4 w-4" />
        </button>
      </div>

      {/* Open: the card. */}
      <article className="fe-card group relative">
        <div className="relative z-10 flex items-center justify-between gap-3 px-0.5 pb-1.5 max-sm:hidden">
          <span className="fe-badge">
            <span className="fe-dot" aria-hidden />
            Next event
          </span>
          <button type="button" onClick={() => set("pill")} className="fe-close -mr-1 grid" aria-label="Minimise next event">
            <ChevronDown aria-hidden className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-3.5 sm:block">
          <EventVisual
            item={item}
            compact
            thumbOnPhone
            sizes="(max-width: 640px) 80px, 260px"
            className="w-20 shrink-0 self-stretch overflow-hidden rounded-2xl sm:aspect-[2/1] sm:w-full"
          />
          <div className="min-w-0 flex-1 py-0.5 pr-10 sm:px-1 sm:pt-3 sm:pr-1">
            <p className="text-[13px] font-semibold text-brand-accent-ink">
              {when ? <time dateTime={item.date!}>{when}</time> : <Text value={item.dateLabel ?? "Date to be confirmed"} />}
              <span className="max-sm:hidden">
                <span aria-hidden> · </span>
                {label}
              </span>
            </p>
            <p className="mt-1 line-clamp-2 text-[16px] leading-[1.2] font-bold tracking-[-0.015em] text-balance sm:text-[1.0625rem]">
              <Link href={`/events/${item.slug}`} className="after:absolute after:inset-0 after:rounded-[inherit]">
                {item.title}
              </Link>
            </p>
            <p className="mt-1 line-clamp-1 text-[13px] text-muted-foreground sm:mt-1.5 sm:text-[14px]">
              {item.time && (
                <>
                  {item.time}
                  <span aria-hidden> · </span>
                </>
              )}
              <Text value={item.location} />
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 px-1 max-sm:hidden">
          <span className="fe-cta" aria-hidden>
            View event
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
          {more > 0 && (
            <Link
              href="/events"
              className="relative z-10 inline-flex min-h-11 items-center text-[14px] font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              {more === 1 ? "+1 more event" : `+${more} more events`}
            </Link>
          )}
        </div>

        {/* Phones: minimise sits in the card's corner. */}
        <button type="button" onClick={() => set("pill")} className="fe-close absolute top-1 right-1 z-10 grid sm:hidden" aria-label="Minimise next event">
          <ChevronDown aria-hidden className="h-5 w-5" />
        </button>
      </article>
    </aside>
  )
}
