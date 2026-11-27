"use server"

import { revalidatePath } from "next/cache"
import { registrationSchema } from "@/lib/schemas/registration"
import { ELAPSED_FIELD, fieldErrors, HONEYPOT_FIELD, looksLikeBot, type FormState } from "@/lib/schemas/common"
import { registerForEvent } from "@/lib/adapters/registration"
import { clientIp, rateLimit } from "@/lib/rate-limit"
import { TURNSTILE_FIELD, verifyTurnstile } from "@/lib/turnstile"
import { getEvent } from "@/content/events"
import { getContact } from "@/content/site-settings"
import { formatDate } from "@/lib/format"
import { site } from "@/content/site"

/** Server action for the registration form on an event page. */
export async function submitRegistration(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw: Record<string, string> = {}
  for (const [k, v] of formData.entries()) if (typeof v === "string" && !k.startsWith("$")) raw[k] = v
  const office = (await getContact()).emails.general

  // Bots fill the hidden honeypot: pretend it worked and store nothing.
  if (raw[HONEYPOT_FIELD]) return { status: "success", reference: "CEAZ-E-RECEIVED" }
  // Sent faster than a person could (often autofill). A real person mustn't be told they're
  // registered when they aren't, so ask them to send it again instead.
  if (looksLikeBot(raw)) {
    delete raw[HONEYPOT_FIELD]
    delete raw[ELAPSED_FIELD]
    return { status: "error", message: "That was quick. Please check your details, then press Register again.", values: raw }
  }
  delete raw[HONEYPOT_FIELD]
  delete raw[ELAPSED_FIELD]

  // Generous per connection (a whole office may register from one Wi-Fi); the per-email limit is tighter.
  const ip = await clientIp()
  if (!rateLimit(`registration-ip:${ip}`, 20, 60 * 60_000).ok) {
    return { status: "error", message: "We've received a lot of registrations from your connection this hour. Please try again later.", values: raw }
  }

  const human = await verifyTurnstile(raw[TURNSTILE_FIELD], ip, "registration")
  delete raw[TURNSTILE_FIELD]
  if (!human.ok) return { status: "error", message: human.message, values: raw }

  const parsed = registrationSchema.safeParse(raw)
  if (!parsed.success) {
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error), values: raw }
  }
  const r = parsed.data

  if (!rateLimit(`registration-email:${r.email.toLowerCase()}`, 5, 60 * 60_000).ok) {
    return { status: "error", message: "Please wait a little before registering again.", values: raw }
  }

  const event = await getEvent(r.event)
  if (!event) return { status: "error", message: "We couldn't find this event. It may have been changed. Please reload the page.", values: raw }

  const result = await registerForEvent(r)
  if (!result.ok) {
    const message = {
      duplicate: "This email address is already registered for this event. Check your inbox for your confirmation and reference.",
      // Older database without the waiting list: the event is full.
      full:
        result.placesLeft && result.placesLeft > 0
          ? `Only ${result.placesLeft} ${result.placesLeft === 1 ? "place is" : "places are"} left. Lower the number of people and register again.`
          : "Sorry, this event is now full.",
      closed: "Registration for this event has closed.",
      not_open: "This event doesn't take registrations on this website.",
      not_found: "We couldn't find this event. It may have been changed. Please reload the page.",
      unavailable: "Sorry, we couldn't register you just now. Please try again in a few minutes.",
    }[result.reason]
    return {
      status: "error",
      message,
      values: raw,
      ...(result.reason === "duplicate" ? { fieldErrors: { email: "Already registered for this event" } } : {}),
      ...(result.reason === "full" && result.placesLeft ? { fieldErrors: { attendees: `Only ${result.placesLeft} left` } } : {}),
    }
  }

  // Emails go after the response, so a slow mail server never holds up the visitor.
  const { sendEmailLater, notifyInbox, dashboardLink, alertsLeftToday } = await import("@/lib/email")
  const { cleanVisitorText: clean } = await import("@/lib/email-render")
  const base = (process.env.NEXT_PUBLIC_SITE_URL || site.url).replace(/\/$/, "")
  const when = [event.date ? formatDate(event.date) : (event.dateLabel ?? "Date to be confirmed"), event.time].filter(Boolean).join(", ")
  const people = r.attendees === 1 ? "1 person" : `${r.attendees} people`
  const names = `Attending: ${r.people.map((x) => clean(x.name, 80)).join(", ")}.`

  sendEmailLater({
    to: r.email,
    replyTo: office,
    subject: result.waitlisted ? `On the waiting list: ${event.title}` : `You're registered: ${event.title}`,
    paragraphs: result.waitlisted
      ? [
          `Hello ${clean(r.name, 60)}, ${event.title} is full, so we've added you to the waiting list (${people} from ${clean(r.organisation, 80)}).`,
          `When: ${when}. Where: ${event.location}.`,
          `If a place frees up, CEAZ will contact you to confirm it. Your reference is ${result.reference}.`,
        ]
      : [
          `Hello ${clean(r.name, 60)}, thank you for registering for ${event.title} (${people} from ${clean(r.organisation, 80)}).`,
          `When: ${when}. Where: ${event.location}.`,
          names,
          ...(event.date ? [`Add it to your calendar: ${base}/events/${event.slug}/calendar.ics`] : []),
          `Your reference is ${result.reference}. If your plans change, contact CEAZ and quote your reference.`,
        ],
    button: { label: "Event details", href: `${base}/events/${event.slug}` },
  })
  if (await alertsLeftToday("event_registrations"))
    sendEmailLater({
      to: notifyInbox(),
      subject: `${result.waitlisted ? "Waiting list" : "New registration"}: ${clean(event.title, 60)}`,
      paragraphs: [
        result.waitlisted
          ? `${clean(r.organisation, 80)} joined the waiting list for ${event.title} (${people}).`
          : `${clean(r.organisation, 80)} registered ${people} for ${event.title}.${result.placesLeft !== null ? ` ${result.placesLeft} ${result.placesLeft === 1 ? "place" : "places"} left.` : ""}`,
        names,
        `Reference ${result.reference}. The attendee list is on the event's Registrations tab in the dashboard.`,
      ],
      button: { label: "Open registrations", href: dashboardLink(`/admin/registrations/${event.slug}`) },
    })

  // Places left on the event page (and the site's event lists) move on.
  revalidatePath(`/events/${event.slug}`)
  return { status: "success", reference: result.reference, email: r.email, waitlisted: result.waitlisted }
}
