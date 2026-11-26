import { getEvent } from "@/content/events"
import { eventToIcs } from "@/lib/ics"

/**
 * /events/<slug>/calendar.ics: the event as a calendar file, linked from the
 * registration confirmation email (the event page has its own download button).
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const event = await getEvent(slug)
  const ics = event ? eventToIcs(event) : null
  if (!ics) return new Response("This event has no date yet.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } })
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}.ics"`,
      "Cache-Control": "public, max-age=300",
    },
  })
}
