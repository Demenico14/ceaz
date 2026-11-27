import Link from "next/link"
import { cn } from "@/lib/utils"

/**
 * Details / Registrations tabs at the top of an event in the dashboard.
 * Registrations shows how many people are coming (and waiting), so it's
 * visible from the Details tab too.
 */
export function EventTabs({
  id,
  current,
  coming,
  waiting,
}: {
  id: string
  current: "details" | "registrations"
  coming: number
  waiting: number
}) {
  const tab = (key: "details" | "registrations", href: string, label: React.ReactNode) => (
    <Link
      href={href}
      aria-current={current === key ? "page" : undefined}
      className={cn(
        "-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-1 text-[15px] font-medium",
        current === key ? "border-primary text-ws-ink" : "border-transparent text-ws-muted hover:text-ws-ink",
      )}
    >
      {label}
    </Link>
  )
  return (
    <nav aria-label="Event" className="mb-6 flex gap-6 border-b border-ws-line">
      {tab("details", `/admin/events/${id}`, "Details")}
      {tab(
        "registrations",
        `/admin/events/${id}?tab=registrations`,
        <>
          Registrations
          <span className="rounded-full bg-ws-side px-2 py-0.5 text-[13px] tabular-nums text-ws-muted">
            {coming}
            {waiting > 0 && ` + ${waiting} waiting`}
          </span>
        </>,
      )}
    </nav>
  )
}
