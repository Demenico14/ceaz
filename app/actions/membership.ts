"use server"

import { membershipSchema } from "@/lib/schemas/membership"
import { ELAPSED_FIELD, fieldErrors, HONEYPOT_FIELD, looksLikeBot, type FormState } from "@/lib/schemas/common"
import { submitMembershipApplication } from "@/lib/adapters/membership"
import { clientIp, rateLimit } from "@/lib/rate-limit"

/** Server action for the membership application form. */
export async function submitMembership(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw: Record<string, string> = {}
  for (const [k, v] of formData.entries()) if (typeof v === "string" && !k.startsWith("$")) raw[k] = v

  // Bots: honeypot filled or sent impossibly fast. Pretend it worked and store nothing.
  if (looksLikeBot(raw)) return { status: "success", reference: "CEAZ-M-RECEIVED" }
  delete raw[HONEYPOT_FIELD]
  delete raw[ELAPSED_FIELD]

  if (!rateLimit(`membership:${await clientIp()}`, 5).ok) {
    return {
      status: "error",
      message:
        "Too many applications from your connection. Please wait 10 minutes and try again, or email admin@ceaz.co.zw.",
      values: raw,
    }
  }

  const parsed = membershipSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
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
      message: "Sorry, we could not send your application. Please try again, or email admin@ceaz.co.zw.",
      values: raw,
    }
  }
}
