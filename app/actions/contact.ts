"use server"

import { contactSchema } from "@/lib/schemas/contact"
import { ELAPSED_FIELD, fieldErrors, HONEYPOT_FIELD, looksLikeBot, type FormState } from "@/lib/schemas/common"
import { submitContactMessage } from "@/lib/adapters/contact"
import { clientIp, rateLimit } from "@/lib/rate-limit"
import { TURNSTILE_FIELD, verifyTurnstile } from "@/lib/turnstile"

/** Server action for the contact form. */
export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw: Record<string, string> = {}
  for (const [k, v] of formData.entries()) if (typeof v === "string" && !k.startsWith("$")) raw[k] = v

  // Bots: honeypot filled or sent impossibly fast. Pretend it worked and store nothing.
  if (looksLikeBot(raw)) return { status: "success", reference: "CEAZ-C-RECEIVED" }
  delete raw[HONEYPOT_FIELD]
  delete raw[ELAPSED_FIELD]

  // Generous per connection (shared office or venue Wi-Fi); the per-email limit below stops repeats.
  const ip = await clientIp()
  if (!rateLimit(`contact-ip:${ip}`, 30).ok) {
    return {
      status: "error",
      message:
        "We're receiving a lot of messages from your connection. Please wait 10 minutes and try again, or email ceaz.zim@gmail.com.",
      values: raw,
    }
  }

  const human = await verifyTurnstile(raw[TURNSTILE_FIELD], ip, "contact")
  delete raw[TURNSTILE_FIELD]
  if (!human.ok) return { status: "error", message: human.message, values: raw }

  const parsed = contactSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
      values: raw,
    }
  }

  if (!rateLimit(`contact-email:${parsed.data.email}`, 5).ok) {
    return {
      status: "error",
      message: "You've sent several messages in the last few minutes. Please wait 10 minutes, or email ceaz.zim@gmail.com.",
      values: raw,
    }
  }

  try {
    const result = await submitContactMessage(parsed.data)
    if (!result.ok) throw new Error(result.error)
    return { status: "success", reference: result.reference }
  } catch {
    return {
      status: "error",
      message: "Sorry, we could not send your message. Please try again, or email ceaz.zim@gmail.com.",
      values: raw,
    }
  }
}
