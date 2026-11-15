import { cn } from "@/lib/utils"

/** Follow-up status of a membership application or contact message. */
const styles: Record<string, { label: string; className: string }> = {
  new: { label: "New", className: "bg-ws-select text-primary" },
  contacted: { label: "Contacted", className: "bg-ws-check text-ws-check-ink" },
  replied: { label: "Replied", className: "bg-ws-live text-ws-live-ink" },
  approved: { label: "Approved", className: "bg-ws-live text-ws-live-ink" },
  declined: { label: "Declined", className: "bg-ws-draft text-ws-draft-ink" },
  closed: { label: "Closed", className: "bg-ws-draft text-ws-draft-ink" },
}

export function ApplicationStatusPill({ status, className }: { status: string; className?: string }) {
  const s = styles[status] ?? styles.new
  return <span className={cn("inline-flex h-6 shrink-0 items-center rounded px-2 text-[13px] font-medium", s.className, className)}>{s.label}</span>
}
