import type { ApplicationStatus } from "@/lib/admin/applications"
import { cn } from "@/lib/utils"

const styles: Record<ApplicationStatus, { label: string; className: string }> = {
  new: { label: "New", className: "bg-ws-select text-primary" },
  contacted: { label: "Contacted", className: "bg-ws-check text-ws-check-ink" },
  approved: { label: "Approved", className: "bg-ws-live text-ws-live-ink" },
  declined: { label: "Declined", className: "bg-ws-draft text-ws-draft-ink" },
}

export function ApplicationStatusPill({ status, className }: { status: ApplicationStatus; className?: string }) {
  const s = styles[status] ?? styles.new
  return <span className={cn("inline-flex h-6 shrink-0 items-center rounded px-2 text-[13px] font-medium", s.className, className)}>{s.label}</span>
}
