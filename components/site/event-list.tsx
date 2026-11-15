"use client"

import { useId } from "react"
import type { EventItem } from "@/content/events"
import { rangeLabel, usePagination } from "@/lib/use-pagination"
import { EventCard } from "./event-card"
import { Pagination } from "./pagination"

const PAGE_SIZE = 10

/** Events, soonest first, ten to a page. The very next event carries the signature edge. */
export function EventList({ items }: { items: EventItem[] }) {
  const { page, pageCount, setPage, start, end } = usePagination(items.length, PAGE_SIZE)
  const listId = useId()
  return (
    <>
      <h2 id={listId} tabIndex={-1} className="sr-only scroll-mt-28">
        Upcoming events{pageCount > 1 && `, showing ${rangeLabel(start, end, items.length)}`}
      </h2>
      <ul className="space-y-6">
        {items.slice(start, end).map((e, i) => (
          <li key={e.slug}>
            <EventCard item={e} featured={page === 1 && i === 0} />
          </li>
        ))}
      </ul>
      <Pagination page={page} pageCount={pageCount} onChange={setPage} anchorId={listId} label="Event pages" />
    </>
  )
}
