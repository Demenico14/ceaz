import type { ContactMessage } from "@/lib/schemas/contact"
import type { AdapterResult } from "./membership"

/**
 * Delivers a validated contact message (e.g. store it and email admin@ceaz.co.zw).
 * The only place to change when a backend or email service is connected.
 * Labour Desk messages may contain sensitive details: restrict access and
 * keep them only as long as the privacy notice says.
 */
export async function submitContactMessage(message: ContactMessage): Promise<AdapterResult> {
  // TODO: connect backend
  const reference = `CEAZ-C-${Date.now().toString(36).toUpperCase()}`
  if (process.env.NODE_ENV !== "production") {
    console.info(`[contact] received message ${reference} (subject: ${message.subject})`)
  }
  return { ok: true, reference }
}
