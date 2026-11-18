import Link from "next/link"
import { cn } from "@/lib/utils"
import { ArrowDown, ArrowUp, CaretUpDown, ListDashes, Table } from "./icons"

/**
 * Table view for dashboard lists, like a Notion database: click a column
 * heading to sort by it, click again to reverse. Sorting happens on the
 * server, through the address (?sort=title&dir=asc), so it works with search,
 * filters and pages, and the view can be bookmarked.
 */

export type View = "list" | "table"
export type Sort = { key: string; asc: boolean }

/** Reads ?sort= and ?dir= safely: only known columns, otherwise the default. */
export function parseSort(sort: string | undefined, dir: string | undefined, allowed: string[], fallback: Sort): Sort {
  if (!sort || !allowed.includes(sort)) return fallback
  return { key: sort, asc: dir !== "desc" }
}

/** "List" and "Table" as a small switch above the list. Remembers filters, search and sort. */
export function ViewToggle({ view, href }: { view: View; href: (view: View) => string }) {
  const options: { value: View; label: string; Icon: typeof Table }[] = [
    { value: "list", label: "List", Icon: ListDashes },
    { value: "table", label: "Table", Icon: Table },
  ]
  return (
    <nav aria-label="View" className="flex rounded-md bg-ws-side p-0.5 text-sm">
      {options.map(({ value, label, Icon }) => (
        <Link
          key={value}
          href={href(value)}
          aria-current={view === value ? "page" : undefined}
          className={cn(
            "inline-flex h-8 pointer-coarse:h-10 items-center gap-1.5 rounded px-2.5 font-medium transition-colors",
            view === value ? "bg-ws-page text-ws-ink shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-ws-muted hover:text-ws-ink",
          )}
        >
          <Icon className="h-4 w-4" aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
  )
}

export type Column = { key: string; label: string; sortable?: boolean; className?: string; align?: "left" | "right" }
export type TableRow = { id: string; href: string; cells: Record<string, React.ReactNode> }

export function DataTable({
  caption,
  columns,
  rows,
  sort,
  sortHref,
}: {
  caption: string
  columns: Column[]
  rows: TableRow[]
  sort: Sort
  sortHref: (key: string, asc: boolean) => string
}) {
  return (
    <div className="-mx-2.5 overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-[15px]">
        <caption className="sr-only">
          {caption}. Column headings sort the table.
        </caption>
        <thead>
          <tr className="border-b border-ws-line text-left text-[13px] text-ws-muted">
            {columns.map((c) => {
              const active = sort.key === c.key
              const ariaSort = active ? (sort.asc ? "ascending" : "descending") : undefined
              return (
                <th key={c.key} scope="col" aria-sort={ariaSort} className={cn("px-2.5 py-1.5 font-medium", c.align === "right" && "text-right", c.className)}>
                  {c.sortable ? (
                    <Link
                      href={sortHref(c.key, active ? !sort.asc : true)}
                      className={cn(
                        "-mx-1.5 inline-flex items-center gap-1 rounded px-1.5 py-1 hover:bg-ws-hover hover:text-ws-ink",
                        active && "text-ws-ink",
                      )}
                    >
                      {c.label}
                      {active ? (
                        sort.asc ? <ArrowUp className="h-3.5 w-3.5" aria-hidden /> : <ArrowDown className="h-3.5 w-3.5" aria-hidden />
                      ) : (
                        <CaretUpDown className="h-3.5 w-3.5 opacity-60" aria-hidden />
                      )}
                      <span className="sr-only">
                        {active ? `, sorted ${sort.asc ? "A to Z, oldest first" : "Z to A, newest first"}. Press to reverse.` : ", press to sort"}
                      </span>
                    </Link>
                  ) : (
                    c.label
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-ws-line">
          {rows.map((r) => (
            // The row lights up for the keyboard too, not just the pointer, since its link covers it all.
            <tr key={r.id} className="group relative hover:bg-ws-hover active:bg-ws-press has-[a:focus-visible]:bg-ws-hover">
              {columns.map((c, i) => (
                <td key={c.key} className={cn("px-2.5 py-2.5 align-middle", c.align === "right" && "text-right", c.className)}>
                  {i === 0 ? (
                    // The first cell's link covers the whole row, so any part of it opens the entry.
                    <Link href={r.href} className="font-medium after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:underline-offset-4">
                      {r.cells[c.key]}
                    </Link>
                  ) : (
                    r.cells[c.key]
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
