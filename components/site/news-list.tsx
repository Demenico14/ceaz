"use client"

import { useEffect, useId, useState } from "react"
import { newsCategories, type NewsCategory, type NewsItem } from "@/content/schema"
import { cn } from "@/lib/utils"
import { NewsCard } from "./news-card"
import { Pagination } from "./pagination"
import { rangeLabel, usePagination } from "@/lib/use-pagination"

const PAGE_SIZE = 10

type Filter = "all" | NewsCategory

/**
 * News cards with a category filter. Only categories that have stories are
 * offered. The choice is kept in the URL (?category=…) so a filtered list can
 * be shared; without JavaScript every story simply shows.
 */
export function NewsList({ items }: { items: NewsItem[] }) {
  const [category, setCategory] = useState<Filter>("all")

  // The category lives in the URL (?category=…): read it after hydration and on Back / Forward.
  useEffect(() => {
    const sync = () => {
      const c = new URLSearchParams(window.location.search).get("category")
      setCategory(c && (newsCategories as readonly string[]).includes(c) ? (c as NewsCategory) : "all")
    }
    sync()
    window.addEventListener("popstate", sync)
    return () => window.removeEventListener("popstate", sync)
  }, [])

  const shown = category === "all" ? items : items.filter((n) => n.category === category)
  const listId = useId()
  const { page, pageCount, setPage, start, end } = usePagination(shown.length, PAGE_SIZE, { anchorId: listId })

  const choose = (next: Filter) => {
    setCategory(next)
    setPage(1, { push: false })
    const url = new URL(window.location.href)
    if (next === "all") url.searchParams.delete("category")
    else url.searchParams.set("category", next)
    window.history.replaceState(window.history.state, "", url)
  }

  const filters: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: "All", count: items.length },
    ...newsCategories
      .map((c) => ({ value: c as Filter, label: c, count: items.filter((n) => n.category === c).length }))
      .filter((f) => f.count > 0),
  ]
  const countLabel = `${shown.length} ${category === "all" ? "" : `${category} `}${shown.length === 1 ? "story" : "stories"}`

  return (
    <div>
      {filters.length > 2 && (
        <div role="group" aria-label="Filter by category" className="mb-8 flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={category === f.value}
              onClick={() => choose(f.value)}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-[15px] font-medium transition-colors",
                category === f.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-card text-foreground hover:border-primary hover:text-primary",
              )}
            >
              {f.label}{" "}
              <span
                className={cn("text-sm", category === f.value ? "text-primary-foreground/80" : "text-muted-foreground")}
              >
                ({f.count})
              </span>
            </button>
          ))}
        </div>
      )}
      {/* Announces filter changes only; page changes move focus to the visible line below instead. */}
      <p className="sr-only" role="status">
        {countLabel}
      </p>
      {pageCount > 1 && (
        <p id={listId} tabIndex={-1} className="mb-6 w-fit scroll-mt-28 rounded-sm text-sm text-muted-foreground">
          Showing {rangeLabel(start, end, shown.length)} {shown.length === 1 ? "story" : "stories"}
        </p>
      )}
      <div className="grid grid-cols-1 content-start gap-6 md:grid-cols-2">
        {shown.slice(start, end).map((n) => (
          <NewsCard key={n.slug} item={n} />
        ))}
      </div>
      <Pagination page={page} pageCount={pageCount} onChange={setPage} anchorId={listId} label="News pages" />
    </div>
  )
}
