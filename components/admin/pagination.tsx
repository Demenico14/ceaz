import Link from "next/link"
import { buttonClass } from "./ui"
import { CaretRight } from "./icons"

/** Rows per page on every long dashboard list. */
export const PAGE_SIZE = 10

/** The page number from a `?page=` value: 1 when missing or nonsense. */
export function pageNumber(value: string | undefined) {
  return Math.max(1, Math.floor(Number(value)) || 1)
}

/** Supabase `.range()` bounds for a page. */
export function pageRange(page: number, size = PAGE_SIZE): [number, number] {
  return [(page - 1) * size, page * size - 1]
}

/** A list URL with its filters kept and the page set (page 1 leaves it out). */
export function listHref(basePath: string, params: Record<string, string | undefined>, page: number) {
  const sp = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v)
  if (page > 1) sp.set("page", String(page))
  const s = sp.toString()
  return s ? `${basePath}?${s}` : basePath
}

/**
 * Previous / Next under a long list, with where you are ("51–100 of 230").
 * Hidden when everything fits on one page.
 */
export function Pagination({
  page,
  total,
  href,
  label,
  noun = ["item", "items"],
  size = PAGE_SIZE,
  previous = "Previous",
  next = "Next",
}: {
  page: number
  total: number
  href: (page: number) => string
  /** For screen readers, e.g. "Application pages". */
  label: string
  noun?: [string, string]
  size?: number
  previous?: string
  next?: string
}) {
  const pages = Math.max(1, Math.ceil(total / size))
  if (pages <= 1 && page <= 1) return null
  const from = Math.min(total, (page - 1) * size + 1)
  const to = Math.min(total, page * size)
  return (
    <nav aria-label={label} className="mt-6 flex items-center justify-between gap-3 border-t border-ws-line pt-4 text-sm">
      {page > 1 ? (
        <Link href={href(Math.min(page - 1, pages))} className={buttonClass("outline")}>
          <CaretRight className="h-3.5 w-3.5 rotate-180" aria-hidden /> {previous}
        </Link>
      ) : (
        <span />
      )}
      <span className="text-ws-muted tabular-nums">
        {page > pages ? `Page ${page} is empty` : `${from}–${to} of ${total} ${total === 1 ? noun[0] : noun[1]}`}
        <span className="sr-only">, page {page} of {pages}</span>
      </span>
      {page < pages ? (
        <Link href={href(page + 1)} className={buttonClass("outline")}>
          {next} <CaretRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
