/**
 * Pure helpers for paginated lists (no React), so they can be unit tested:
 * see tests/page-items.test.mts.
 */

/** Page numbers to show: always the first and last, the current page and its neighbours, gaps as "…". */
export function pageItems(page: number, count: number): (number | "gap")[] {
  const pages = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count))
  const sorted = [...pages].sort((a, b) => a - b)
  const items: (number | "gap")[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) items.push(p - sorted[i - 1] === 2 ? p - 1 : "gap")
    items.push(p)
  })
  return items
}

/** "1–10 of 24" style range for status lines. */
export function rangeLabel(start: number, end: number, total: number) {
  if (total === 0) return "0"
  return `${start + 1}–${Math.min(end, total)} of ${total}`
}
