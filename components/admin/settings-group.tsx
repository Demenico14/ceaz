import Link from "next/link"
import { CaretRight, Lock, Warning } from "./icons"

export type SettingsRow = {
  href: string
  label: string
  Icon: React.ComponentType<{ className?: string }>
  /** What's there now, in a few words. */
  summary: string
  /** Something that needs doing, shown as an amber note. */
  attention?: string
  readOnly?: boolean
}

/** A titled group of settings rows in one bordered list, like a settings pane. */
export function SettingsGroup({ title, rows }: { title: string; rows: SettingsRow[] }) {
  const id = `set-${title.toLowerCase().replace(/\W+/g, "-")}`
  return (
    <section aria-labelledby={id} className="mb-10">
      <h2 id={id} className="mb-2 px-1 text-[13px] font-semibold text-ws-muted">
        {title}
      </h2>
      <ul className="divide-y divide-ws-line overflow-hidden rounded-xl border border-ws-line">
        {rows.map(({ href, label, Icon, summary, attention, readOnly }) => (
          <li key={href} className="first:*:rounded-t-[11px] last:*:rounded-b-[11px]">
            <Link
              href={href}
              className="ws-focus-inset group flex min-h-[68px] items-center gap-4 px-4 py-3 transition-colors hover:bg-ws-hover active:bg-ws-press sm:px-5"
            >
              <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ws-side text-ws-muted transition-colors group-hover:text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 text-[15px] font-medium">
                  {label}
                  {readOnly && (
                    <span className="inline-flex items-center gap-1 text-[13px] font-normal text-ws-muted">
                      <Lock className="h-3.5 w-3.5" aria-hidden /> Read only
                    </span>
                  )}
                </span>
                <span className="block truncate text-[13px] text-ws-muted">{summary}</span>
                {attention && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded bg-ws-check px-1.5 text-xs font-medium leading-5 text-ws-check-ink">
                    <Warning className="h-3.5 w-3.5" aria-hidden /> {attention}
                  </span>
                )}
              </span>
              <CaretRight className="h-4 w-4 shrink-0 text-ws-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

