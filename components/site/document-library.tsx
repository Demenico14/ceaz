"use client"

import { useEffect, useId, useMemo, useState } from "react"
import { Search } from "@/components/site/icons"
import { documentTypeLabels, type CbaDocument, type DocumentType } from "@/content/documents"
import { cn } from "@/lib/utils"
import { DocumentRow } from "./document-row"
import { Pagination } from "./pagination"
import { rangeLabel, usePagination } from "@/lib/use-pagination"

const PAGE_SIZE = 10

type Filter = "all" | DocumentType

/** Searchable, filterable CBA list. Documents arrive sorted newest first. */
export function DocumentLibrary({ documents }: { documents: CbaDocument[] }) {
  const [query, setQuery] = useState("")
  const [type, setType] = useState<Filter>("all")
  const searchId = useId()

  // Accept a search from the URL (?q=…), e.g. from the 404 page's search box.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q")
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL after hydration
    if (q) setQuery(q.slice(0, 100))
  }, [])

  const filters: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: "All", count: documents.length },
    ...(Object.keys(documentTypeLabels) as DocumentType[]).map((t) => ({
      value: t,
      label: documentTypeLabels[t],
      count: documents.filter((d) => d.type === t).length,
    })),
  ]

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return documents.filter((d) => {
      if (type !== "all" && d.type !== type) return false
      if (!q) return true
      return [d.title, d.siNumber ?? "", d.summary, String(d.year), documentTypeLabels[d.type]]
        .join(" ")
        .toLowerCase()
        .includes(q)
    })
  }, [documents, query, type])

  const listId = useId()
  const { page, pageCount, setPage, start, end } = usePagination(results.length, PAGE_SIZE, { anchorId: listId })

  return (
    <div>
      <div className="mb-10 flex flex-col gap-6 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={type === f.value}
              onClick={() => {
                setType(f.value)
                setPage(1, { push: false })
              }}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-[15px] font-medium transition-colors",
                type === f.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-card text-foreground hover:border-primary hover:text-primary",
              )}
            >
              {f.label}{" "}
              <span
                className={cn("text-sm", type === f.value ? "text-primary-foreground/80" : "text-muted-foreground")}
              >
                ({f.count})
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-80">
          <label htmlFor={searchId} className="sr-only">
            Search agreements and circulars
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1, { push: false })
            }}
            placeholder="Search by title, SI number or year"
            className="min-h-12 w-full rounded-md border border-input bg-card py-2 pr-3 pl-10 text-base transition-[border-color,box-shadow] hover:border-muted-foreground focus:border-primary focus:shadow-[0_0_0_3px_rgb(95_4_3/0.16)] focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
      </div>

      <h2 className="sr-only">Documents</h2>
      {/* Announces search results only; page changes move focus to the visible line below instead. */}
      <p aria-live="polite" className="sr-only">
        {`${results.length} ${results.length === documents.length ? "" : "matching "}${
          results.length === 1 ? "document" : "documents"
        }`}
      </p>
      <p id={listId} tabIndex={-1} className="mb-6 w-fit scroll-mt-28 rounded-sm text-sm text-muted-foreground">
        {`Showing ${pageCount > 1 ? rangeLabel(start, end, results.length) : results.length} ${
          results.length === documents.length ? "" : "matching "
        }${results.length === 1 ? "document" : "documents"}${
          results.length === documents.length ? "" : ` (${documents.length} in total)`
        }, newest first.`}
      </p>

      {results.length > 0 ? (
        <>
          <ul className="space-y-4">
            {results.slice(start, end).map((d) => (
              <li key={d.slug}>
                <DocumentRow doc={d} />
              </li>
            ))}
          </ul>
          <Pagination page={page} pageCount={pageCount} onChange={setPage} anchorId={listId} label="Document pages" />
        </>
      ) : (
        <div className="rounded-lg border border-dashed border-input p-10 text-center text-muted-foreground">
          <p>No documents match your search. Try an SI number such as &ldquo;25 of 2022&rdquo;.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("")
              setType("all")
              setPage(1, { push: false })
            }}
            className="mt-4 inline-flex min-h-11 items-center rounded-md border border-primary/40 px-5 text-[15px] font-semibold text-primary hover:border-primary hover:bg-tint"
          >
            Clear search and filters
          </button>
        </div>
      )}
    </div>
  )
}
