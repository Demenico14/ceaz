import Link from "next/link"
import { cn } from "@/lib/utils"
import { FavouriteButton } from "./favourite-button"

/** Shared dashboard pieces: buttons, status pills, page headings, empty states. */

/*
 * Each kind has a hover, a pressed state (so a tap on a phone, where there is
 * no hover, still shows it landed) and no hover change while disabled.
 */
export const button = {
  base: "inline-flex min-h-9 pointer-coarse:min-h-11 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover disabled:hover:bg-primary",
  quiet: "text-ws-ink hover:bg-ws-hover active:bg-ws-press disabled:hover:bg-transparent",
  outline: "border border-ws-line bg-ws-page text-ws-ink hover:bg-ws-hover active:bg-ws-press disabled:hover:bg-ws-page",
  danger: "text-ws-danger hover:bg-ws-danger-soft active:bg-ws-danger-soft disabled:hover:bg-transparent",
  /** Solid red, for the final button of an "Are you sure?" that can't be undone. */
  destructive: "bg-ws-danger text-white hover:bg-ws-danger-hover active:bg-ws-danger-hover disabled:hover:bg-ws-danger",
}

export function buttonClass(kind: keyof Omit<typeof button, "base"> = "outline", className?: string) {
  return cn(button.base, button[kind], className)
}

export type StatusKind = "draft" | "review" | "published" | "current" | "superseded" | "check"

const statusStyle: Record<StatusKind, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-ws-draft text-ws-draft-ink" },
  review: { label: "Ready to publish", className: "bg-ws-check text-ws-check-ink" },
  published: { label: "Published", className: "bg-ws-live text-ws-live-ink" },
  current: { label: "Current", className: "bg-ws-live text-ws-live-ink" },
  superseded: { label: "Archived", className: "bg-ws-draft text-ws-draft-ink" },
  check: { label: "Needs a checker", className: "bg-ws-check text-ws-check-ink" },
}

export function StatusPill({ status, label, className }: { status: StatusKind; label?: string; className?: string }) {
  const s = statusStyle[status]
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center rounded px-2 text-[13px] font-medium", s.className, className)}>
      {label ?? s.label}
    </span>
  )
}

/** Page heading in the workspace: large title, one quiet line under it, actions to the right. */
export function WorkspaceHeader({
  title,
  description,
  actions,
  icon,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
  icon?: React.ReactNode
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {icon && <div className="mb-3 text-ws-muted">{icon}</div>}
        <div className="flex items-center gap-1">
          <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.015em] text-ws-ink">{title}</h1>
          <FavouriteButton className="mt-1" />
        </div>
        {description && <p className="mt-2 max-w-[62ch] text-[15px] text-ws-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  )
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: { href: string; label: string } }) {
  return (
    <div className="rounded-lg border border-dashed border-ws-line px-6 py-12 text-center">
      <p className="font-semibold text-ws-ink">{title}</p>
      <p className="mx-auto mt-1 max-w-[46ch] text-sm text-ws-muted">{body}</p>
      {action && (
        <Link href={action.href} className={buttonClass("primary", "mt-5")}>
          {action.label}
        </Link>
      )}
    </div>
  )
}

/** "edited today" / "edited 15 Nov 2026": relative words in lower case, dates as written. */
export function inSentence(value: string | null | undefined) {
  const label = shortDate(value, { relative: true })
  return label === "Today" || label === "Yesterday" ? label.toLowerCase() : label
}

/** "15 Nov 2026" for lists; "Today" and "Yesterday" for recent edits. */
export function shortDate(value: string | null | undefined, { relative = false } = {}) {
  if (!value) return ""
  const d = new Date(value.length === 10 ? `${value}T12:00:00Z` : value)
  if (relative) {
    const days = Math.floor((Date.now() - d.getTime()) / 86_400_000)
    if (days <= 0) return "Today"
    if (days === 1) return "Yesterday"
  }
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Harare" })
}

/**
 * A Notion-style callout: an icon and a short note on a soft tint, for things
 * like "Only admins can change this" or "Waiting for an admin to publish".
 */
export function Callout({
  icon: Icon,
  tone = "neutral",
  children,
  className,
}: {
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  tone?: "neutral" | "wait"
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-lg px-4 py-3 text-[15px] leading-relaxed text-pretty",
        tone === "wait" ? "bg-ws-check text-ws-check-ink" : "bg-ws-side text-ws-ink",
        className,
      )}
    >
      {Icon && <Icon className={cn("mt-1 h-4 w-4 shrink-0", tone === "neutral" && "text-ws-muted")} aria-hidden />}
      <div className="min-w-0">{children}</div>
    </div>
  )
}
