"use server"

import { membershipSchema } from "@/lib/schemas/membership"
import { ELAPSED_FIELD, fieldErrors, HONEYPOT_FIELD, looksLikeBot, type FormState } from "@/lib/schemas/common"
import { submitMembershipApplication } from "@/lib/adapters/membership"
import { clientIp, rateLimit } from "@/lib/rate-limit"
import { TURNSTILE_FIELD, verifyTurnstile } from "@/lib/turnstile"

/** Server action for the membership application form. */
export async function submitMembership(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw: Record<string, string> = {}
  for (const [k, v] of formData.entries()) if (typeof v === "string" && !k.startsWith("$")) raw[k] = v

  // Bots: honeypot filled or sent impossibly fast. Pretend it worked and store nothing.
  if (looksLikeBot(raw)) return { status: "success", reference: "CEAZ-M-RECEIVED" }
  delete raw[HONEYPOT_FIELD]
  delete raw[ELAPSED_FIELD]

  // At most 10 applications an hour from one connection (an office, home or
  // venue Wi-Fi); the per-email limit below stops repeats from one applicant.
  const ip = await clientIp()
  if (!rateLimit(`membership-ip:${ip}`, 10, 60 * 60_000).ok) {
    return {
      status: "error",
      message:
        "We've received the maximum number of applications from your connection this hour. Please try again in an hour, or email ceaz.zim@gmail.com.",
      values: raw,
    }
  }

  const human = await verifyTurnstile(raw[TURNSTILE_FIELD], ip, "membership")
  delete raw[TURNSTILE_FIELD]
  if (!human.ok) return { status: "error", message: human.message, values: raw }

  const parsed = membershipSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
      values: raw,
    }
  }

  if (!rateLimit(`membership-email:${parsed.data.email}`, 3, 60 * 60_000).ok) {
    return {
      status: "error",
      message:
        "We already have applications from this email address. Please wait an hour before sending another, or email ceaz.zim@gmail.com.",
      values: raw,
    }
  }

  try {
    const result = await submitMembershipApplication(parsed.data)
    if (!result.ok) throw new Error(result.error)
    return { status: "success", reference: result.reference }
  } catch {
    return {
      status: "error",
      message: "Sorry, we could not send your application. Please try again, or email ceaz.zim@gmail.com.",
      values: raw,
    }
  }
}
