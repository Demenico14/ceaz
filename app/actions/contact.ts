"use server"

import { contactSchema } from "@/lib/schemas/contact"
import { ELAPSED_FIELD, fieldErrors, HONEYPOT_FIELD, looksLikeBot, type FormState } from "@/lib/schemas/common"
import { submitContactMessage } from "@/lib/adapters/contact"
import { clientIp, rateLimit } from "@/lib/rate-limit"

/** Server action for the contact form. */
export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw: Record<string, string> = {}
  for (const [k, v] of formData.entries()) if (typeof v === "string" && !k.startsWith("$")) raw[k] = v

  // Bots: honeypot filled or sent impossibly fast. Pretend it worked and store nothing.
  if (looksLikeBot(raw)) return { status: "success", reference: "CEAZ-C-RECEIVED" }
  delete raw[HONEYPOT_FIELD]
  delete raw[ELAPSED_FIELD]

  if (!rateLimit(`contact:${await clientIp()}`, 5).ok) {
    return {
      status: "error",
      message:
        "Too many messages from your connection. Please wait 10 minutes and try again, or email admin@ceaz.co.zw.",
      values: raw,
    }
  }

  const parsed = contactSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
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
      message: "Sorry, we could not send your message. Please try again, or email admin@ceaz.co.zw.",
      values: raw,
    }
  }
}
