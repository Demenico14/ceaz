import "server-only"
import type { MembershipApplication } from "@/lib/schemas/membership"
import { supabaseConfigured } from "@/lib/supabase/env"

export type AdapterResult = { ok: true; reference: string } | { ok: false; error: string }

/**
 * Stores a validated membership application in Supabase
 * (membership_applications), where staff see it in the dashboard under
 * Applications.
 *
 * It is written with the server-only service role key: the table has no public
 * insert rule, so nobody can skip the form's spam and rate-limit checks by
 * writing to the database directly.
 *
 * Data protection: this record contains personal data (contact person, phone,
 * email). Only signed-in staff can read it. Keep it only as long as the
 * privacy notice says.
 */
export async function submitMembershipApplication(application: MembershipApplication): Promise<AdapterResult> {
  const reference = `CEAZ-M-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 36 ** 2)
    .toString(36)
    .toUpperCase()
    .padStart(2, "0")}`

  if (!supabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    // Without a database an application would be lost. Fail visibly in production; log in development.
    if (process.env.NODE_ENV === "production") {
      return { ok: false, error: "Membership applications are not connected to the database (SUPABASE_SERVICE_ROLE_KEY)." }
    }
    console.info(`[membership] received application ${reference} (sector: ${application.sector}); not stored: no service key`)
    return { ok: true, reference }
  }

  const { serviceClient } = await import("@/lib/supabase/service")
  const { error } = await serviceClient()
    .from("membership_applications")
    .insert({
      reference,
      organisation_name: application.organisationName,
      trading_name: application.tradingName ?? null,
      sector: application.sector,
      establishment_class: application.establishmentClass,
      employees: application.employees,
      city: application.city,
      physical_address: application.physicalAddress,
      contact_name: application.contactName,
      job_title: application.jobTitle,
      email: application.email,
      phone: application.phone,
      nec_registration: application.necRegistration ?? null,
      heard_about: application.heardAbout ?? null,
      consent_updates: Boolean(application.consentUpdates),
    })
  if (error) return { ok: false, error: error.message }
  return { ok: true, reference }
}
