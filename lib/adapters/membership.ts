import type { MembershipApplication } from "@/lib/schemas/membership"

export type AdapterResult = { ok: true; reference: string } | { ok: false; error: string }

/**
 * Stores a validated membership application.
 *
 * This is the ONLY place that needs changing to connect a backend. The UI and
 * the server action stay the same. Example (Supabase):
 *
 *   const { data, error } = await supabase
 *     .from("membership_applications")
 *     .insert({ ...application, status: "pending" })
 *     .select("id")
 *     .single()
 *
 * Data protection: this record contains personal data (contact person, phone,
 * email). Store it in the location stated in the POTRAZ licence application,
 * restrict access to staff who process memberships, and keep it only as long
 * as the privacy notice says.
 */
export async function submitMembershipApplication(application: MembershipApplication): Promise<AdapterResult> {
  // TODO: connect backend
  const reference = `CEAZ-M-${Date.now().toString(36).toUpperCase()}`

  if (process.env.NODE_ENV !== "production") {
    // Development only. Never log personal data.
    console.info(`[membership] received application ${reference} (sector: ${application.sector})`)
  }

  return { ok: true, reference }
}
