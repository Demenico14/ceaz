"use client"

import { useEffect, useRef, useState } from "react"

/**
 * Page state for a client-side list. The page is kept in the URL (?page=2)
 * so a page can be shared or bookmarked; page 1 has no parameter. Each page
 * change is a browser history entry, so Back returns to the previous page of
 * the list. Filters and searches should call setPage(1) when they change.
 */
export function usePagination(total: number, pageSize: number, { anchorId }: { anchorId?: string } = {}) {
  const [requested, setRequested] = useState(1)
  // The page in the URL as of the last change, to tell page changes from other history steps.
  const urlPage = useRef(1)

  useEffect(() => {
    const fromUrl = () => {
      const p = Number(new URLSearchParams(window.location.search).get("page"))
      return Number.isInteger(p) && p > 1 ? p : 1
    }
    urlPage.current = fromUrl()
    setRequested(urlPage.current)
    // Back / Forward: show that page and take focus to the top of the list, as the page buttons do.
    const onPop = () => {
      const p = fromUrl()
      if (p === urlPage.current) return
      urlPage.current = p
      setRequested(p)
      if (anchorId) focusAnchor(anchorId)
    }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [anchorId])

  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(requested, pageCount)

  /** `push: false` for resets caused by a filter or search (no extra history entry). */
  const setPage = (next: number, { push = true }: { push?: boolean } = {}) => {
    const url = new URL(window.location.href)
    if (next <= 1) url.searchParams.delete("page")
    else url.searchParams.set("page", String(next))
    const changed = url.href !== window.location.href
    urlPage.current = Math.max(1, next)
    setRequested(next)
    if (!changed) return
    if (push) window.history.pushState(window.history.state, "", url)
    else window.history.replaceState(window.history.state, "", url)
  }

  return { page, pageCount, setPage, start: (page - 1) * pageSize, end: page * pageSize }
}

/** After the list re-renders: scroll its top into view and move keyboard focus there. */
export function focusAnchor(anchorId: string) {
  requestAnimationFrame(() => {
    const anchor = document.getElementById(anchorId)
    anchor?.scrollIntoView({ block: "start" })
    anchor?.focus({ preventScroll: true })
  })
}

export { rangeLabel } from "./page-items"
