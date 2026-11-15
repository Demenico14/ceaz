import Link from "next/link"
import { cn } from "@/lib/utils"
import { buttonClass } from "./ui"
import { MagnifyingGlass } from "./icons"

/**
 * The bar above every dashboard list: filter tabs on the left (each a link,
 * so the view can be bookmarked), a search box on the right. Plain links and
 * a GET form, so it works before scripts load.
 */
export function ListToolbar({
  basePath,
  param,
  current,
  filters,
  q,
  searchLabel,
  placeholder,
  filterLabel = "Filter",
}: {
  basePath: string
  /** Query parameter the tabs set, e.g. "status". */
  param: string
  current: string
  filters: { value: string; label: string; count?: number }[]
  q: string
  searchLabel: string
  placeholder: string
  filterLabel?: string
}) {
  const href = (value: string) =>
    `${basePath}?${new URLSearchParams({ ...(value ? { [param]: value } : {}), ...(q ? { q } : {}) })}`
  return (
    <div className="mb-3 flex flex-wrap items-center gap-3 border-b border-ws-line pb-3">
      <nav aria-label={filterLabel} className="flex flex-wrap gap-1">
        {filters.map((f) => (
          <Link
            key={f.value || "all"}
            href={href(f.value)}
            aria-current={current === f.value ? "page" : undefined}
            className={buttonClass("quiet", current === f.value ? "bg-ws-hover font-semibold" : "text-ws-muted")}
          >
            {f.label}
            {f.count !== undefined && <span className="tabular-nums text-ws-muted">{f.count}</span>}
          </Link>
        ))}
      </nav>
      <form role="search" className="ml-auto w-full sm:w-auto" action={basePath}>
        {current && <input type="hidden" name={param} value={current} />}
        <label className="relative block">
          <span className="sr-only">{searchLabel}</span>
          <MagnifyingGlass className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ws-muted" aria-hidden />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={placeholder}
            className={cn(
              "h-9 w-full rounded-md bg-ws-side pl-8 pr-3 text-sm placeholder:text-ws-muted hover:bg-ws-hover focus:bg-ws-page focus:shadow-[inset_0_0_0_1px_var(--color-ws-line)] pointer-coarse:h-11 sm:w-64",
            )}
          />
        </label>
      </form>
    </div>
  )
}

/** A one-line outcome above a list or form: done (green) or a problem (red). */
export function Banner({ kind = "ok", children }: { kind?: "ok" | "error"; children: React.ReactNode }) {
  return (
    <p
      role={kind === "ok" ? "status" : "alert"}
      className={cn(
        "mb-4 rounded-md px-3.5 py-2.5 text-sm",
        kind === "ok" ? "bg-ws-live text-ws-live-ink" : "bg-ws-danger-soft text-ws-danger",
      )}
    >
      {children}
    </p>
  )
}
