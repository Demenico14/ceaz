"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import type { EventItem } from "@/content/schema"
import { formatDate } from "@/lib/format"
import { EventVisual, eventTypeStyle } from "./event-advert"
import { ArrowRight, X } from "./icons"
import { Text } from "./text"

const STATE_KEY = "ceaz_event_card"

/** "10 Dec", for the collapsed pill. */
function shortDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(iso + "T00:00:00Z"))
}

/**
 * The next event, floating in the bottom-right corner of the homepage, in the
 * spirit of a studio's "available" badge: a rounded card with a live "Next event"
 * pill, the event's photo (or branded panel), a large title, when and where, and
 * a pill button to the event. Closing it folds it into a small pill in the
 * corner ("Next event · 10 Dec"); the pill opens it again. The choice lasts for
 * the browsing session.
 *
 * Hidden while the intro plays and while the cookie banner (same corner) is up
 * (.floating-event in globals.css). Rendered hidden, then shown in the remembered
 * state once mounted, so there is no flash.
 */
export function FloatingEvent({ item, more = 0 }: { item: EventItem; more?: number }) {
  const box = useRef<HTMLElement>(null)
  const key = `${STATE_KEY}:${item.slug}`

  const set = (state: "open" | "pill", focus = false) => {
    const el = box.current
    if (!el) return
    el.dataset.state = state
    el.hidden = false
    try {
      sessionStorage.setItem(key, state)
    } catch {}
    if (focus) el.querySelector<HTMLElement>(state === "open" ? ".fe-close" : ".fe-pill")?.focus()
  }

  useEffect(() => {
    let state: "open" | "pill" = "open"
    try {
      if (sessionStorage.getItem(key) === "pill") state = "pill"
    } catch {}
    const el = box.current
    if (!el) return
    el.dataset.state = state
    el.hidden = false
  }, [key])

  const { label } = eventTypeStyle[item.type]
  const when = item.date ? formatDate(item.date) : null

  return (
    <aside ref={box} hidden aria-label="Next event" className="floating-event fixed right-3 bottom-3 left-3 z-50 sm:left-auto sm:right-5 sm:bottom-5">
      {/* Folded: a pill like a studio's availability badge. */}
      <button type="button" onClick={() => set("open", true)} className="fe-pill ml-auto" aria-expanded="false">
        <span className="fe-dot" aria-hidden />
        Next event
        <span aria-hidden className="text-muted-foreground">·</span>
        <span className="text-muted-foreground">{item.date ? shortDate(item.date) : "Date TBC"}</span>
      </button>

      {/* Open: the card. */}
      <article className="fe-card group relative">
        <div className="flex items-center justify-between gap-3 px-1 pb-3 max-sm:hidden">
          <span className="fe-badge">
            <span className="fe-dot" aria-hidden />
            Next event
          </span>
          <button type="button" onClick={() => set("pill", true)} className="fe-close" aria-label={`Fold away: ${item.title}`} aria-expanded="true">
            <X aria-hidden className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-3.5 sm:block">
          <EventVisual
            item={item}
            compact
            thumbOnPhone
            sizes="(max-width: 640px) 80px, 320px"
            className="w-20 shrink-0 self-stretch overflow-hidden rounded-2xl sm:aspect-[16/10] sm:w-full"
          />
          <div className="min-w-0 flex-1 py-0.5 pr-9 sm:px-1 sm:pt-4 sm:pr-1">
            <p className="text-[13px] font-semibold text-brand-accent-ink">
              {when ? <time dateTime={item.date!}>{when}</time> : <Text value={item.dateLabel ?? "Date to be confirmed"} />}
              <span className="max-sm:hidden">
                <span aria-hidden> · </span>
                {label}
              </span>
            </p>
            <h2 className="mt-1 line-clamp-2 text-[16px] leading-[1.2] font-bold tracking-[-0.015em] text-balance sm:text-[1.375rem]">
              <Link href={`/events/${item.slug}`} className="after:absolute after:inset-0 after:rounded-[inherit] max-sm:after:rounded-3xl">
                {item.title}
              </Link>
            </h2>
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

        <div className="mt-4 flex items-center justify-between gap-3 px-1 max-sm:hidden">
          <span className="fe-cta">
            View event
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
          {more > 0 && (
            <Link href="/events" className="relative z-10 text-[14px] font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground">
              {more === 1 ? "+1 more" : `+${more} more`}
            </Link>
          )}
        </div>

        {/* Phones: the fold button sits in the card's corner. */}
        <button
          type="button"
          onClick={() => set("pill", true)}
          className="fe-close absolute top-2 right-2 z-10 sm:hidden"
          aria-label={`Fold away: ${item.title}`}
          aria-expanded="true"
        >
          <X aria-hidden className="h-4 w-4" />
        </button>
      </article>
    </aside>
  )
}
