"use client"

import { useEffect, useState } from "react"

/**
 * Page state for a client-side list. The page is kept in the URL (?page=2)
 * so a page can be shared or bookmarked; page 1 has no parameter. Each page
 * change is a browser history entry, so Back returns to the previous page of
 * the list. Filters and searches should call setPage(1) when they change.
 */
export function usePagination(total: number, pageSize: number) {
  const [requested, setRequested] = useState(1)

  useEffect(() => {
    const sync = () => {
      const p = Number(new URLSearchParams(window.location.search).get("page"))
      setRequested(Number.isInteger(p) && p > 1 ? p : 1)
    }
    sync() // after hydration: open the page named in the URL
    window.addEventListener("popstate", sync) // Back / Forward
    return () => window.removeEventListener("popstate", sync)
  }, [])

  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(requested, pageCount)

  /** `push: false` for resets caused by a filter or search (no extra history entry). */
  const setPage = (next: number, { push = true }: { push?: boolean } = {}) => {
    const url = new URL(window.location.href)
    if (next <= 1) url.searchParams.delete("page")
    else url.searchParams.set("page", String(next))
    const changed = url.href !== window.location.href
    setRequested(next)
    if (!changed) return
    if (push) window.history.pushState(window.history.state, "", url)
    else window.history.replaceState(window.history.state, "", url)
  }

  return { page, pageCount, setPage, start: (page - 1) * pageSize, end: page * pageSize }
}

/** "1–10 of 24" style range for status lines. */
export function rangeLabel(start: number, end: number, total: number) {
  if (total === 0) return "0"
  return `${start + 1}–${Math.min(end, total)} of ${total}`
}
