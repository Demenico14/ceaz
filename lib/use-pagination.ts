"use client"

import { useEffect, useState } from "react"

/**
 * Page state for a client-side list. The page is kept in the URL (?page=2)
 * so a page can be shared or bookmarked; page 1 has no parameter. Filters and
 * searches should call setPage(1) when they change.
 */
export function usePagination(total: number, pageSize: number) {
  const [requested, setRequested] = useState(1)

  useEffect(() => {
    const p = Number(new URLSearchParams(window.location.search).get("page"))
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL after hydration
    if (Number.isInteger(p) && p > 1) setRequested(p)
  }, [])

  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(requested, pageCount)

  const setPage = (next: number) => {
    setRequested(next)
    const url = new URL(window.location.href)
    if (next <= 1) url.searchParams.delete("page")
    else url.searchParams.set("page", String(next))
    window.history.replaceState(window.history.state, "", url)
  }

  return { page, pageCount, setPage, start: (page - 1) * pageSize, end: page * pageSize }
}

/** "1–10 of 24" style range for status lines. */
export function rangeLabel(start: number, end: number, total: number) {
  if (total === 0) return "0"
  return `${start + 1}–${Math.min(end, total)} of ${total}`
}
