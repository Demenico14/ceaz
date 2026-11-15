"use client"

import { useId } from "react"
import type { EventItem } from "@/content/schema"
import { rangeLabel, usePagination } from "@/lib/use-pagination"
import { EventCard } from "./event-card"
import { Pagination } from "./pagination"

const PAGE_SIZE = 10

/** Events, soonest first, ten to a page. The very next event carries the signature edge. */
export function EventList({ items }: { items: EventItem[] }) {
  const listId = useId()
  const { page, pageCount, setPage, start, end } = usePagination(items.length, PAGE_SIZE, { anchorId: listId })
  return (
    <>
      <h2 className="sr-only">Upcoming events</h2>
      {pageCount > 1 && (
        <p id={listId} tabIndex={-1} className="mb-6 w-fit scroll-mt-28 rounded-sm text-sm text-muted-foreground">
          Showing {rangeLabel(start, end, items.length)} events
        </p>
      )}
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
