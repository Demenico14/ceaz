"use client"

import { useEffect, useId, useState } from "react"
import { newsCategories, type NewsCategory, type NewsItem } from "@/content/schema"
import { cn } from "@/lib/utils"
import { NewsLead, NewsRow, NewsTeaser } from "./news-story"
import { Pagination } from "./pagination"
import { rangeLabel, usePagination } from "@/lib/use-pagination"

/** Lead story plus the row of three beneath it. */
const FRONT = 4
const PAGE_SIZE = 10

type Filter = "all" | NewsCategory

/** Section heading with a heavy rule above it, as in a newspaper. */
export function NewsRuleHeading({ id, children, className }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <h2 id={id} className={cn("border-t-[3px] border-foreground pt-3 text-lg font-bold tracking-[-0.01em]", className)}>
      {children}
    </h2>
  )
}

/**
 * The News page as a front page: lead story, a row of three, then a dense
 * list of the rest beside `aside` (the Facebook feed). A category bar filters
 * all of it. The choice is kept in the URL (?category=…) so a filtered page
 * can be shared; without JavaScript every story simply shows.
 */
export function NewsList({ items, aside }: { items: NewsItem[]; aside?: React.ReactNode }) {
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
  const [lead, ...secondary] = shown.slice(0, FRONT)
  const rest = shown.slice(FRONT)
  const listId = useId()
  const { page, pageCount, setPage, start, end } = usePagination(rest.length, PAGE_SIZE, { anchorId: listId })

  const choose = (next: Filter) => {
    setCategory(next)
    setPage(1, { push: false })
    const url = new URL(window.location.href)
    if (next === "all") url.searchParams.delete("category")
    else url.searchParams.set("category", next)
    window.history.replaceState(window.history.state, "", url)
  }

  const filters: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: "All news", count: items.length },
    ...newsCategories
      .map((c) => ({ value: c as Filter, label: c, count: items.filter((n) => n.category === c).length }))
      .filter((f) => f.count > 0),
  ]
  const countLabel = `${shown.length} ${category === "all" ? "" : `${category} `}${shown.length === 1 ? "story" : "stories"}`

  if (items.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
        <div className="min-w-0">
          <NewsRuleHeading>News</NewsRuleHeading>
          <p className="mt-5 max-w-[52ch] leading-relaxed text-muted-foreground">
            No news yet. Updates on agreements, wages, advocacy and the industry will appear here.
          </p>
        </div>
        {aside}
      </div>
    )
  }

  return (
    <div>
      {filters.length > 2 && (
        <div
          role="group"
          aria-label="Filter by category"
          className="-mx-6 mb-10 flex gap-x-6 overflow-x-auto border-b border-border px-6 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 lg:mb-12"
        >
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={category === f.value}
              onClick={() => choose(f.value)}
              className={cn(
                "-mb-px inline-flex min-h-11 shrink-0 items-center gap-1.5 border-b-[3px] whitespace-nowrap text-[15px] font-semibold transition-colors",
                category === f.value
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
              )}
            >
              {f.label}
              <span className="text-sm font-normal text-muted-foreground">({f.count})</span>
            </button>
          ))}
        </div>
      )}
      {/* Announces filter changes only; page changes move focus to the visible line below instead. */}
      <p className="sr-only" role="status">
        {countLabel}
      </p>

      {page === 1 && lead && (
        <>
          <h2 className="sr-only">Top stories</h2>
          <NewsLead item={lead} headingLevel="h3" />
          {secondary.length > 0 && (
            <div className="mt-12 grid grid-cols-1 gap-10 border-t border-border pt-10 md:grid-cols-3 md:gap-6 lg:mt-16 lg:gap-8 lg:pt-12">
              {secondary.map((n) => (
                <NewsTeaser key={n.slug} item={n} />
              ))}
            </div>
          )}
        </>
      )}

      <div className={cn("grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16", page === 1 && "mt-16 lg:mt-20")}>
        <div className="min-w-0">
          <NewsRuleHeading id={`${listId}-heading`}>{page === 1 ? "More news" : "News"}</NewsRuleHeading>
          {pageCount > 1 && (
            <p id={listId} tabIndex={-1} className="mt-3 w-fit scroll-mt-28 rounded-sm text-sm text-muted-foreground">
              Showing {rangeLabel(start, end, rest.length)} of the older {rest.length === 1 ? "story" : "stories"}
            </p>
          )}
          {rest.length > 0 ? (
            <div className="divide-y divide-border">
              {rest.slice(start, end).map((n) => (
                <NewsRow key={n.slug} item={n} />
              ))}
            </div>
          ) : (
            <p className="mt-5 leading-relaxed text-muted-foreground">
              {shown.length === 1
                ? `That is the only ${category === "all" ? "" : `${category} `}story so far.`
                : `All ${shown.length} ${category === "all" ? "" : `${category} `}stories are shown above.`}{" "}
              Older stories will be listed here as CEAZ publishes more.
            </p>
          )}
          <Pagination page={page} pageCount={pageCount} onChange={setPage} anchorId={listId} label="News pages" />
        </div>
        {aside}
      </div>
    </div>
  )
}
