import "server-only"
import { cache } from "react"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { siteSettings, type Compliance, type Conditions, type Contact } from "@/lib/admin/site-settings"
import { tbc } from "./placeholder"

/**
 * CONTACT DETAILS, CONDITIONS SUMMARY AND COMPLIANCE GUIDE — edited by admins
 * in the dashboard. Read once per request; anything never saved (or invalid)
 * falls back to the starting text in content/site.ts, conditions.ts and
 * compliance.ts, so the website never breaks.
 */
const loadAll = cache(async (): Promise<Record<string, unknown>> => {
  if (!supabaseConfigured()) return {}
  const keys = Object.values(siteSettings).map((s) => s.key)
  const { data } = await publicClient().from("settings").select("key, value").in("key", keys)
  return Object.fromEntries((data ?? []).map((r) => [r.key, r.value]))
})

async function read<N extends keyof typeof siteSettings>(name: N) {
  const { key, schema, fallback } = siteSettings[name]
  const raw = (await loadAll())[key]
  if (raw === undefined) return fallback
  const parsed = schema.safeParse(raw)
  return (parsed.success ? parsed.data : fallback) as typeof fallback
}

/** Contact details, with "[CEAZ to supply: …]" where the DPO or licence are still blank. */
export async function getContact(): Promise<Contact & { dpo: { name: string; email: string }; potrazLicence: string }> {
  const c = (await read("contact")) as Contact
  return {
    ...c,
    dpo: { name: c.dpo.name || tbc("Data Protection Officer's name"), email: c.dpo.email || tbc("Data Protection Officer's email") },
    potrazLicence: c.potrazLicence || tbc("POTRAZ data controller licence number"),
  }
}

export async function getConditions(): Promise<Conditions> {
  return (await read("conditions")) as Conditions
}

export async function getCompliance(): Promise<Compliance> {
  return (await read("compliance")) as Compliance
}

/** "No. 157 Paternoster Court, J. Chinamano Ave / 7th Street, Harare, Zimbabwe" */
export function fullAddress(c: Contact) {
  return [...c.address.lines, c.address.city, c.address.country].join(", ")
}
