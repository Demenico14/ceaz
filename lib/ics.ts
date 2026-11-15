import type { EventItem } from "@/content/schema"
import { site } from "@/content/site"

/** Escape text for iCalendar (RFC 5545). */
function esc(v: string) {
  return v
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/[,;]/g, (m) => `\\${m}`)
}

/** A minimal all-day .ics entry, so "Add to calendar" works in Google, Outlook and Apple Calendar. */
export function eventToIcs(event: EventItem): string | null {
  if (!event.date) return null
  const day = event.date.replace(/-/g, "")
  const next = new Date(event.date + "T00:00:00Z")
  next.setUTCDate(next.getUTCDate() + 1)
  const end = next.toISOString().slice(0, 10).replace(/-/g, "")
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "")
  const url = `${site.url.replace(/\/$/, "")}/events/${event.slug}`
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${site.shortName}//Events//EN`,
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${event.slug}@${site.domain}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${esc(event.title)}`,
    `DESCRIPTION:${esc(event.excerpt + (event.time ? ` Time: ${event.time}.` : "") + " " + url)}`,
    `LOCATION:${esc(event.location)}`,
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n")
}
