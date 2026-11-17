import Image from "next/image"
import Link from "next/link"
import { photos } from "@/content/images"
import { photoPlaceholders } from "@/content/photo-placeholders"
import type { NewsCategory, NewsItem } from "@/content/schema"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { Badge } from "./badge"
import { BowlFood, Coins, Megaphone, Newspaper, PushPin } from "./icons"

/**
 * News, laid out like a publication: a category kicker in place of a badge,
 * strong headlines, and a photo (or, without one, a tinted panel carrying the
 * category so the story still looks deliberate). Used by the News page, the
 * article page's "More news" and the home page's "Latest from CEAZ".
 */

const categoryStyle: Record<NewsCategory, { kicker: string; panel: string; Icon: typeof Coins }> = {
  "Wages and CBAs": { kicker: "text-primary", panel: "bg-tint text-primary", Icon: Coins },
  Notice: { kicker: "text-info", panel: "bg-info-soft text-info", Icon: PushPin },
  Advocacy: { kicker: "text-brand-accent-ink", panel: "bg-brand-accent-soft text-brand-accent-ink", Icon: Megaphone },
  "Press release": { kicker: "text-foreground", panel: "bg-muted text-foreground", Icon: Newspaper },
  Industry: { kicker: "text-foreground", panel: "bg-muted text-foreground", Icon: BowlFood },
}

/** "WAGES AND CBAS" in the category's colour, with a Sample flag on layout examples. */
export function NewsKicker({ item, className }: { item: NewsItem; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className={cn("text-[13px] font-bold tracking-[0.08em] uppercase", categoryStyle[item.category].kicker)}>
        {item.category}
      </span>
      {item.isSample && <Badge tone="warning">Sample</Badge>}
    </p>
  )
}

export function NewsDate({ item, className }: { item: NewsItem; className?: string }) {
  return (
    <time dateTime={item.date} className={cn("text-sm text-muted-foreground", className)}>
      {formatDate(item.date)}
    </time>
  )
}

/** The site's own images keep their registered crop and loading preview. */
function registered(src: string) {
  return Object.values(photos).find((p) => p.src === src)
}

/**
 * A story's photo in a sized box (give it an aspect ratio via className), or
 * the category panel when it has none. `alt` is empty unless asked for: next
 * to its headline the photo is decorative; the article page passes the caption.
 */
export function NewsImage({
  item,
  className,
  sizes,
  priority = false,
  alt = "",
  variant = "panel",
}: {
  item: NewsItem
  className?: string
  sizes: string
  priority?: boolean
  alt?: string
  /** "panel": icon and category label; "thumb": icon only, for small list thumbnails. */
  variant?: "panel" | "thumb"
}) {
  if (!item.image) {
    const { panel, Icon } = categoryStyle[item.category]
    if (variant === "thumb") {
      return (
        <div aria-hidden className={cn("relative overflow-hidden rounded-lg", panel, className)}>
          <Icon weight="thin" className="absolute inset-0 m-auto h-3/5 w-3/5 opacity-40" />
        </div>
      )
    }
    // Same branded maroon panel as events (components/site/event-advert.tsx), with the category.
    return (
      <div
        aria-hidden
        className={cn(
          "relative overflow-hidden rounded-lg bg-[linear-gradient(135deg,var(--brand-600)_0%,var(--brand-800)_100%)] text-inverse-foreground",
          className,
        )}
      >
        <span className="absolute inset-y-0 left-0 w-1.5 bg-brand-accent" />
        <Icon weight="thin" className="absolute right-[6%] bottom-[8%] h-[46%] w-auto text-brand-accent opacity-60" />
        <span className="absolute bottom-4 left-5 max-w-[70%] text-xl leading-tight font-bold tracking-[-0.01em] text-white sm:bottom-5 sm:left-6 sm:text-2xl">
          {item.category}
        </span>
      </div>
    )
  }
  const known = registered(item.image)
  const preview = photoPlaceholders[item.image]
  return (
    <div
      className={cn("photo relative rounded-lg", className)}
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

/** Headline link that makes the whole story block clickable. */
function Headline({ item, className, as: Tag = "h3" }: { item: NewsItem; className?: string; as?: "h2" | "h3" }) {
  return (
    <Tag className={cn("text-balance", className)}>
      <Link
        href={`/news/${item.slug}`}
        className="decoration-2 underline-offset-[0.18em] group-hover:underline after:absolute after:inset-0 after:rounded-[inherit]"
      >
        {item.title}
      </Link>
    </Tag>
  )
}

/** The top story: big photo beside (or, on phones, above) the headline and standfirst. */
export function NewsLead({ item, headingLevel = "h2" }: { item: NewsItem; headingLevel?: "h2" | "h3" }) {
  return (
    <article className="signature-edge group relative grid grid-cols-1 overflow-hidden rounded-xl bg-card shadow-card transition-[box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-raised lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-center">
      <NewsImage
        item={item}
        priority
        className="aspect-[3/2] w-full rounded-none"
        sizes="(max-width: 1024px) 100vw, 60vw"
      />
      <div className="p-6 sm:p-8 lg:p-12">
        <NewsKicker item={item} className="mb-3" />
        <Headline
          item={item}
          as={headingLevel}
          className="text-[2rem] leading-[1.08] font-bold tracking-[-0.025em] md:text-[2.5rem] lg:text-[2.75rem]"
        />
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground lg:text-xl">{item.excerpt}</p>
        <NewsDate item={item} className="mt-5 block" />
      </div>
    </article>
  )
}

/** A secondary story: photo on top, headline, short standfirst. */
export function NewsTeaser({ item, large = false }: { item: NewsItem; large?: boolean }) {
  return (
    <article className="group relative flex flex-col">
      <NewsImage
        item={item}
        className={cn("mb-4 w-full", large ? "aspect-[16/9]" : "aspect-[3/2]")}
        sizes={large ? "(max-width: 1024px) 100vw, 55vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
      />
      <NewsKicker item={item} className="mb-2" />
      <Headline
        item={item}
        className={large ? "text-2xl leading-tight font-bold tracking-[-0.02em] lg:text-[2rem]" : "line-clamp-3 text-xl leading-snug font-bold md:text-lg lg:text-xl"}
      />
      <p className={cn("mt-2 leading-relaxed text-muted-foreground", large ? "text-lg" : "line-clamp-3")}>{item.excerpt}</p>
      <NewsDate item={item} className="mt-3" />
    </article>
  )
}

/** A dense list line: kicker and date, headline, small thumbnail on the right. */
export function NewsRow({ item }: { item: NewsItem }) {
  return (
    <article className="group relative flex items-start gap-4 py-5 sm:gap-6">
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <NewsKicker item={item} />
          <NewsDate item={item} />
        </div>
        <Headline item={item} className="text-lg leading-snug font-semibold sm:text-xl" />
        <p className="mt-2 line-clamp-2 leading-relaxed text-muted-foreground max-sm:hidden">{item.excerpt}</p>
      </div>
      <NewsImage
        item={item}
        variant="thumb"
        className="aspect-[4/3] w-24 shrink-0 sm:w-36"
        sizes="(max-width: 640px) 96px, 144px"
      />
    </article>
  )
}
