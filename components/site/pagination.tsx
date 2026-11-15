"use client"

import { focusAnchor } from "@/lib/use-pagination"
import { pageItems } from "@/lib/page-items"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight } from "./icons"

const cell =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md text-[15px] font-medium transition-colors"

/**
 * Previous / numbered pages / Next. Renders nothing for a single page.
 * After a change it scrolls back to the top of the list and moves keyboard
 * focus there (`anchorId` must be focusable, e.g. tabIndex={-1}).
 * Phones show "Page 2 of 5" between the arrows instead of every number.
 */
export function Pagination({
  page,
  pageCount,
  onChange,
  anchorId,
  label = "Pages",
}: {
  page: number
  pageCount: number
  onChange: (page: number) => void
  anchorId: string
  label?: string
}) {
  if (pageCount <= 1) return null

  const go = (p: number) => {
    if (p < 1 || p > pageCount || p === page) return
    onChange(p)
    focusAnchor(anchorId)
  }

  return (
    <nav aria-label={label} className="mt-10 flex items-center justify-between gap-2 border-t border-border pt-6">
      <button
        type="button"
        onClick={() => go(page - 1)}
        disabled={page === 1}
        className={cn(cell, "px-3 text-primary hover:bg-tint disabled:pointer-events-none disabled:text-muted-foreground/60")}
      >
        <ChevronLeft aria-hidden className="h-4 w-4" />
        Previous
      </button>

      <p className="text-[15px] text-muted-foreground sm:hidden">
        Page {page} of {pageCount}
      </p>
      <ul className="hidden items-center gap-1 sm:flex">
        {pageItems(page, pageCount).map((p, i) =>
          p === "gap" ? (
            <li key={`gap-${i}`} aria-hidden className="px-1 text-muted-foreground">
              …
            </li>
          ) : (
            <li key={p}>
              <button
                type="button"
                onClick={() => go(p)}
                aria-current={p === page ? "page" : undefined}
                aria-label={`Page ${p}`}
                className={cn(
                  cell,
                  "px-2 tabular-nums",
                  p === page ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-tint hover:text-primary",
                )}
              >
                {p}
              </button>
            </li>
          ),
        )}
      </ul>

      <button
        type="button"
        onClick={() => go(page + 1)}
        disabled={page === pageCount}
        className={cn(cell, "px-3 text-primary hover:bg-tint disabled:pointer-events-none disabled:text-muted-foreground/60")}
      >
        Next
        <ChevronRight aria-hidden className="h-4 w-4" />
      </button>
    </nav>
  )
}
