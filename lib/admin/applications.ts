import { classOptions, heardAboutOptions, sectorOptions } from "@/content/membership"

/** Labels for membership applications in the dashboard. */

export const applicationStatuses = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "approved", label: "Approved" },
  { value: "declined", label: "Declined" },
] as const
export type ApplicationStatus = (typeof applicationStatuses)[number]["value"]

const find = (opts: readonly { value: string; label: string }[], v: string | null | undefined) =>
  opts.find((o) => o.value === v)?.label ?? v ?? ""

export const sectorLabel = (v: string) => find(sectorOptions, v)
export const classLabel = (v: string) => find(classOptions, v)
export const heardAboutLabel = (v: string | null) => (v ? find(heardAboutOptions, v) : "")
