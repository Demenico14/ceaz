import "server-only"
import { contactSubjects, type ContactMessage } from "@/lib/schemas/contact"
import { supabaseConfigured } from "@/lib/supabase/env"
import type { AdapterResult } from "./membership"

/**
 * Stores a validated contact message in Supabase (contact_messages), where
 * staff read and answer it in the dashboard under Messages.
 *
 * Written with the server-only service role key: the table has no public
 * insert rule, so nobody can skip the form's spam checks. Labour Desk messages
 * may contain sensitive details: only signed-in staff can read them; keep them
 * only as long as the privacy notice says.
 */
export async function submitContactMessage(message: ContactMessage): Promise<AdapterResult> {
  const reference = `CEAZ-C-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 36 ** 2)
    .toString(36)
    .toUpperCase()
    .padStart(2, "0")}`

  if (!supabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    // Without a database the message would be lost. Fail visibly in production; log in development.
    if (process.env.NODE_ENV === "production") {
      return { ok: false, error: "Contact messages are not connected to the database (SUPABASE_SERVICE_ROLE_KEY)." }
    }
    console.info(`[contact] received message ${reference} (subject: ${message.subject}); not stored: no service key`)
    return { ok: true, reference }
  }

  const { serviceClient } = await import("@/lib/supabase/service")
  const { data, error } = await serviceClient()
    .from("contact_messages")
    .insert({
      reference,
      name: message.name,
      organisation: message.organisation ?? null,
      email: message.email,
      phone: message.phone ?? null,
      subject: message.subject,
      message: message.message,
      consent_updates: Boolean(message.consentUpdates),
    })
    .select("id")
    .single()
  if (error) return { ok: false, error: error.message }

  // Tell CEAZ's inbox. Only who and the subject: Labour Desk messages can be
  // sensitive, so the message itself is read in the dashboard, behind sign-in.
  const { sendEmailLater, notifyInbox, dashboardLink, alertsLeftToday } = await import("@/lib/email")
  const { cleanVisitorText: clean } = await import("@/lib/email-render")
  const topic = contactSubjects.find((s) => s.value === message.subject)?.label ?? "General enquiry"
  if (await alertsLeftToday("contact_messages")) sendEmailLater({
    to: notifyInbox(),
    subject: `New message from the website: ${topic}`,
    paragraphs: [
      `${clean(message.name, 60)}${message.organisation ? ` (${clean(message.organisation)})` : ""} sent a message through the Contact page.`,
      `Reference ${reference}. Open it in the dashboard to read it and reply.`,
    ],
    button: { label: "Open the message", href: dashboardLink(`/admin/messages/${data.id}`) },
  })
  return { ok: true, reference }
}
