import Link from "next/link"
import { MapPin } from "@/components/site/icons"
import type { EventItem } from "@/content/events"
import { formatDate } from "@/lib/format"
import { Badge } from "./badge"
import { Text } from "./text"
import { cn } from "@/lib/utils"

/** `featured` marks the next event with the maroon-to-clay signature edge. */
export function EventCard({ item, featured = false }: { item: EventItem; featured?: boolean }) {
  return (
    <article
      className={cn(
        "card-link group relative grid gap-6 p-6 sm:grid-cols-[minmax(9rem,160px)_1fr] lg:p-8",
        featured && "signature-edge",
      )}
    >
      <div className="border-b border-border pb-4 sm:border-r sm:border-b-0 sm:pr-6 sm:pb-0">
        {item.date ? (
          <time dateTime={item.date} className="font-semibold text-2xl">
            {formatDate(item.date)}
          </time>
        ) : (
          <p className="text-sm">
            <Text value={item.dateLabel ?? "Date to be confirmed"} />
          </p>
        )}
        {item.time && <p className="mt-1 text-sm text-muted-foreground">{item.time}</p>}
      </div>
      <div>
        <div className="mb-3 flex flex-wrap gap-2">
          <Badge>{item.type}</Badge>
          {item.isSample && <Badge tone="warning">Sample</Badge>}
        </div>
        <h3 className="mb-2 font-semibold text-xl lg:text-2xl">
          <Link
            href={`/events/${item.slug}`}
            className="after:absolute after:inset-0 after:rounded-lg group-hover:underline group-hover:underline-offset-4"
          >
            {item.title}
          </Link>
        </h3>
        <p className="mb-4 leading-relaxed text-muted-foreground">{item.excerpt}</p>
        <p className="flex items-center gap-2 text-sm">
          <MapPin aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
          <Text value={item.location} />
        </p>
      </div>
    </article>
  )
}
