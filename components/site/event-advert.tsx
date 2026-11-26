import Image from "next/image"
import Link from "next/link"
import { photos } from "@/content/images"
import { photoPlaceholders } from "@/content/photo-placeholders"
import type { EventItem } from "@/content/schema"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { Badge } from "./badge"
import { ButtonLink } from "./button-link"
import {
  ArrowRight,
  CalendarCheck,
  Check,
  ClipboardText,
  Clock,
  GraduationCap,
  Handshake,
  MapPin,
  Users,
} from "./icons"
import { Text } from "./text"

/**
 * Events as corporate adverts: a strong photo or branded maroon panel, the
 * event type as a label, a calendar-style date block, venue and a clear call
 * to action. Used by the Events page, an event's own page and anywhere else
 * events are promoted. Mirrors the news-story building blocks.
 */

type EventType = EventItem["type"]

export const eventTypeStyle: Record<EventType, { label: string; Icon: typeof Users }> = {
  AGM: { label: "Annual General Meeting", Icon: Users },
  Training: { label: "HR training course", Icon: GraduationCap },
  Forum: { label: "Industry forum", Icon: Handshake },
  Briefing: { label: "HR briefing", Icon: ClipboardText },
}

/** Where the main button goes: the registration page, or an email to the office. */
export function registerLink(item: EventItem, email: string) {
  return item.registrationUrl
    ? { href: item.registrationUrl, label: "Register", external: true }
    : {
        href: `mailto:${email}?subject=${encodeURIComponent(`Registration: ${item.title}`)}`,
        label: "Register by email",
        external: false,
      }
}

/** "What you'll cover": the first bullet list in the event's details, if it has one. */
export function eventHighlights(item: EventItem, max = 4): string[] {
  const out: string[] = []
  for (const line of item.body.split("\n")) {
    const m = line.match(/^\s*[-*]\s+(.+)$/)
    if (m) out.push(m[1].replace(/\*\*|__|\*|_/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim())
    else if (out.length && line.trim()) break
    if (out.length === max) break
  }
  return out
}

/** "AGM" / "HR TRAINING COURSE" label; `light` on maroon. */
export function EventKicker({
  item,
  light = false,
  prefix,
  className,
}: {
  item: EventItem
  light?: boolean
  /** e.g. "Next event", set before the type on the same line. */
  prefix?: string
  className?: string
}) {
  return (
    <p className={cn("flex flex-wrap items-center gap-2", className)}>
      {prefix && (
        <span className={cn("text-[13px] font-bold tracking-[0.08em] uppercase", light ? "text-white" : "text-foreground")}>
          {prefix} <span aria-hidden>·</span>
        </span>
      )}
      <span
        className={cn(
          "text-[13px] font-bold tracking-[0.08em] uppercase",
          light ? "text-brand-accent-soft" : "text-brand-accent-ink",
        )}
      >
        {eventTypeStyle[item.type].label}
      </span>
      {item.isSample && <Badge tone="warning">Sample</Badge>}
    </p>
  )
}

/** Calendar tile: month, big day number, weekday and year. "TBC" while the date is not set. */
export function EventDateTile({ item, className }: { item: EventItem; className?: string }) {
  if (!item.date) {
    return (
      <div className={cn("flex w-20 flex-col items-center rounded-md bg-card py-3 text-center ring-1 ring-black/10", className)}>
        <span className="text-xs font-bold tracking-[0.12em] text-brand-accent-ink uppercase">Date</span>
        <span className="text-2xl leading-tight font-bold text-primary">TBC</span>
      </div>
    )
  }
  const d = new Date(item.date + "T00:00:00Z")
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(d)
  return (
    <time
      dateTime={item.date}
      className={cn("flex w-20 flex-col items-center overflow-hidden rounded-md bg-card text-center ring-1 ring-black/10", className)}
    >
      <span className="w-full bg-primary py-1 text-xs font-bold tracking-[0.12em] text-primary-foreground uppercase">
        {part({ month: "short" })}
      </span>
      <span className="pt-1 text-[2rem] leading-none font-bold tracking-[-0.03em] text-foreground">
        {part({ day: "numeric" })}
      </span>
      <span className="pt-1 pb-2 text-xs text-muted-foreground">
        {part({ weekday: "short" })} {part({ year: "numeric" })}
      </span>
    </time>
  )
}

/** Date (or the "date to show" text), time and venue as icon rows. */
export function EventFacts({ item, light = false, className }: { item: EventItem; light?: boolean; className?: string }) {
  const icon = cn("mt-0.5 h-5 w-5 shrink-0", light ? "text-brand-accent" : "text-primary")
  return (
    <ul className={cn("space-y-3 text-[15px] leading-snug", className)}>
      <li className="flex gap-3">
        <CalendarCheck aria-hidden className={icon} />
        <span className="sr-only">Date: </span>
        {item.date ? formatDate(item.date) : <Text value={item.dateLabel ?? "Date to be confirmed"} />}
      </li>
      {item.time && (
        <li className="flex gap-3">
          <Clock aria-hidden className={icon} />
          <span className="sr-only">Time: </span>
          {item.time}
        </li>
      )}
      <li className="flex gap-3">
        <MapPin aria-hidden className={icon} />
        <span className="sr-only">Venue: </span>
        <Text value={item.location} />
      </li>
    </ul>
  )
}

/**
 * The event's photo in a sized box, or (without one) a branded maroon panel:
 * a deep maroon gradient, a clay accent bar, the type's icon drawn large and
 * the event type set as display text, so it reads as a designed advert.
 */
export function EventVisual({
  item,
  className,
  sizes,
  priority = false,
  alt = "",
  compact = false,
}: {
  item: EventItem
  className?: string
  sizes: string
  priority?: boolean
  alt?: string
  /** Smaller type for card-sized panels. */
  compact?: boolean
}) {
  if (!item.image) {
    const { Icon } = eventTypeStyle[item.type]
    return (
      <div
        aria-hidden
        className={cn(
          "relative overflow-hidden bg-[linear-gradient(135deg,var(--brand-600)_0%,var(--brand-800)_100%)] text-inverse-foreground",
          className,
        )}
      >
        <span className="absolute inset-y-0 left-0 w-1.5 bg-brand-accent" />
        <Icon weight="thin" className="absolute right-[6%] bottom-[8%] h-[46%] w-auto text-brand-accent opacity-60" />
        <span
          className={cn(
            "absolute left-6 font-bold tracking-[-0.02em] text-white/95 uppercase",
            compact ? "bottom-5 text-2xl" : "bottom-6 text-3xl sm:bottom-8 sm:left-8 sm:text-4xl lg:text-5xl",
          )}
        >
          {item.type}
        </span>
      </div>
    )
  }
  const known = Object.values(photos).find((p) => p.src === item.image)
  const preview = photoPlaceholders[item.image]
  return (
    <div
      className={cn("photo relative rounded-none", className)}
      style={preview ? { backgroundColor: preview.color } : undefined}
      suppressHydrationWarning
    >
      <span aria-hidden className="photo-shimmer" />
      <Image
        src={item.image}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("photo-main object-cover", priority && "photo-eager")}
        style={{ objectPosition: known?.position ?? "50% 40%" }}
      />
    </div>
  )
}

/** Ticked "What you'll cover" list for training and briefings. */
function Highlights({ items, light = false }: { items: string[]; light?: boolean }) {
  if (!items.length) return null
  return (
    <div className="mt-6">
      <p className={cn("mb-2 text-sm font-semibold", light ? "text-inverse-foreground" : "text-foreground")}>
        What you’ll cover
      </p>
      <ul className="space-y-2">
        {items.map((h) => (
          <li key={h} className={cn("flex gap-2 text-[15px]", light ? "text-inverse-muted" : "text-muted-foreground")}>
            <Check aria-hidden className={cn("mt-0.5 h-4 w-4 shrink-0", light ? "text-brand-accent" : "text-primary")} />
            {h}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The next event as a full-width advert: photo or brand panel beside a maroon copy block. */
export function EventHeroAd({ item, email }: { item: EventItem; email: string }) {
  const cta = registerLink(item, email)
  const highlights = item.type === "Training" || item.type === "Briefing" ? eventHighlights(item, 3) : []
  return (
    <article className="signature-edge grid overflow-hidden rounded-xl bg-inverse text-inverse-foreground shadow-raised lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <div className="relative">
        <EventVisual
          item={item}
          priority
          className="aspect-[16/10] w-full lg:aspect-auto lg:h-full lg:min-h-[460px]"
          sizes="(max-width: 1024px) 100vw, 640px"
        />
        <EventDateTile item={item} className="absolute top-5 right-5 sm:top-6 sm:right-6" />
      </div>
      <div className="inverse flex flex-col p-6 sm:p-8 lg:p-12">
        <EventKicker item={item} light prefix="Next event" className="mb-4" />
        <h3 className="text-3xl leading-[1.08] font-bold tracking-[-0.025em] text-balance text-white md:text-4xl lg:text-[2.75rem]">
          {item.title}
        </h3>
        <p className="mt-4 text-lg leading-relaxed text-inverse-muted">{item.excerpt}</p>
        <EventFacts item={item} light className="mt-6 text-inverse-foreground" />
        <Highlights items={highlights} light />
        <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-8">
          <ButtonLink href={cta.href} variant="light" external={cta.external}>
            {cta.label}
          </ButtonLink>
          <ButtonLink href={`/events/${item.slug}`} variant="outline-light" arrow={false}>
            Event details
          </ButtonLink>
        </div>
      </div>
    </article>
  )
}

/** An upcoming event as an advert card: visual with date tile, label, title, facts and buttons. */
export function EventAdCard({ item, email }: { item: EventItem; email: string }) {
  const cta = registerLink(item, email)
  const highlights = item.type === "Training" ? eventHighlights(item, 3) : []
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-card transition-[box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-raised">
      <div className="relative">
        <EventVisual item={item} compact className="aspect-[16/9] w-full" sizes="(max-width: 768px) 100vw, 50vw" />
        <EventDateTile item={item} className="absolute right-4 -bottom-8" />
      </div>
      <div className="flex flex-1 flex-col p-6 pt-5">
        <EventKicker item={item} className="mb-2 pr-20" />
        <h3 className="line-clamp-3 pr-16 text-xl leading-snug font-bold text-balance sm:text-2xl">
          <Link
            href={`/events/${item.slug}`}
            className="decoration-2 underline-offset-[0.18em] group-hover:underline after:absolute after:inset-0 after:rounded-xl"
          >
            {item.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 leading-relaxed text-muted-foreground">{item.excerpt}</p>
        <EventFacts item={item} className="mt-5" />
        <Highlights items={highlights} />
        <div className="relative z-10 mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-5 sm:mt-auto">
          <a
            href={cta.href}
            {...(cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-primary px-5 text-[15px] font-semibold text-primary-foreground shadow-button hover:bg-primary-hover"
          >
            {cta.label}
            {cta.external && <span className="sr-only"> (opens in a new tab)</span>}
            <ArrowRight aria-hidden className="h-4 w-4" />
          </a>
          <Link
            href={`/events/${item.slug}`}
            className="inline-flex min-h-11 items-center text-[15px] font-semibold text-primary hover:underline hover:underline-offset-4"
          >
            Details<span className="sr-only">: {item.title}</span>
          </Link>
        </div>
      </div>
    </article>
  )
}

/**
 * A small upcoming-event card for the homepage: date tile, type, title, time
 * and venue, and the register link. Text only, so it stays light on slow
 * connections. The title link covers the card; the register link sits above it.
 */
export function EventMiniCard({ item, email }: { item: EventItem; email: string }) {
  const cta = registerLink(item, email)
  return (
    <article className="group relative flex h-full gap-5 rounded-xl bg-card p-5 shadow-card transition-[box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-raised sm:p-6">
      <EventDateTile item={item} className="shrink-0 self-start" />
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="mb-1.5 text-[13px] font-bold tracking-[0.08em] text-brand-accent-ink uppercase">
          {eventTypeStyle[item.type].label}
        </p>
        <h3 className="line-clamp-3 text-lg leading-snug font-bold text-balance">
          <Link
            href={`/events/${item.slug}`}
            className="decoration-2 underline-offset-[0.18em] group-hover:underline after:absolute after:inset-0 after:rounded-xl"
          >
            {item.title}
          </Link>
        </h3>
        <p className="mt-2 text-[15px] leading-snug text-muted-foreground">
          {!item.date && (
            <>
              <Text value={item.dateLabel ?? "Date to be confirmed"} />
              <br />
            </>
          )}
          {item.time && (
            <>
              {item.time}
              <span aria-hidden> · </span>
            </>
          )}
          <Text value={item.location} />
        </p>
        <a
          href={cta.href}
          {...(cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="relative z-10 mt-4 inline-flex min-h-11 items-center gap-1.5 self-start text-[15px] font-semibold text-primary hover:underline hover:underline-offset-4 sm:mt-auto sm:pt-4"
        >
          {cta.label}
          <span className="sr-only">: {item.title}</span>
          {cta.external && <span className="sr-only"> (opens in a new tab)</span>}
          <ArrowRight aria-hidden className="h-4 w-4" />
        </a>
      </div>
    </article>
  )
}

/** A past event: one quiet line. */
export function PastEventRow({ item }: { item: EventItem }) {
  return (
    <article className="group relative grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
      <p className="text-sm text-muted-foreground">
        {item.date ? <time dateTime={item.date}>{formatDate(item.date)}</time> : null}
      </p>
      <div className="min-w-0">
        <h3 className="text-base leading-snug font-semibold">
          <Link href={`/events/${item.slug}`} className="group-hover:underline after:absolute after:inset-0">
            {item.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {eventTypeStyle[item.type].label} · <Text value={item.location} />
        </p>
      </div>
    </article>
  )
}

/**
 * The next event as a small card on the home hero: date tile, what it is,
 * when and where, and a link to its page. Only shown when an event is coming up.
 */
export function HeroEventCard({ item, more = 0, className }: { item: EventItem; more?: number; className?: string }) {
  const { Icon, label } = eventTypeStyle[item.type]
  return (
    <article
      className={cn(
        "group relative flex gap-4 rounded-xl bg-card p-4 shadow-raised ring-1 ring-black/5 transition-transform duration-200 ease-out hover:-translate-y-0.5 sm:p-5",
        className,
      )}
    >
      <EventDateTile item={item} className="shrink-0 self-start" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-[13px] font-semibold text-brand-accent-ink">
          <Icon aria-hidden className="h-4 w-4" />
          {label}
        </p>
        <h2 className="mt-1 line-clamp-2 text-[17px] leading-snug font-bold text-balance">
          <Link
            href={`/events/${item.slug}`}
            className="decoration-2 underline-offset-[0.18em] group-hover:underline after:absolute after:inset-0 after:rounded-xl"
          >
            {item.title}
          </Link>
        </h2>
        <p className="mt-1 line-clamp-2 text-[14px] leading-snug text-muted-foreground">
          {!item.date && (
            <>
              <Text value={item.dateLabel ?? "Date to be confirmed"} />
              <span aria-hidden> · </span>
            </>
          )}
          {item.time && (
            <>
              {item.time}
              <span aria-hidden> · </span>
            </>
          )}
          <Text value={item.location} />
        </p>
        <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] font-semibold text-primary">
          <span className="inline-flex items-center gap-1">
            Event details <ArrowRight aria-hidden className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
          {more > 0 && (
            <Link href="/events" className="relative z-10 font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground">
              {more === 1 ? "1 more event" : `${more} more events`}
            </Link>
          )}
        </p>
      </div>
    </article>
  )
}
