import "server-only"
import { cache } from "react"
import { redirect } from "next/navigation"
import { staffClient } from "@/lib/supabase/server"

export type Role = "editor" | "admin" | "superadmin"
export type Staff = {
  id: string
  email: string
  name: string
  role: Role
  /** Admin or super admin: publishes and runs the site. */
  isAdmin: boolean
  /** Super admin: also looks after admins' accounts, roles and passwords. */
  isSuperAdmin: boolean
  /** A super admin set a temporary password: they must choose their own before anything else. */
  mustChangePassword: boolean
  /** Has an authenticator app set up (a verified second factor). */
  hasTwoFactor: boolean
  /** Signed in with password AND authenticator code this session (aal2). */
  verified: boolean
  /** Has seen (or skipped) the first-time tour. */
  onboarded: boolean
  /** When the authenticator code was last entered (Unix seconds), for sensitive actions. */
  codeAt: number
}

/** Sensitive actions need the authenticator code entered within this many minutes. */
export const FRESH_CODE_MINUTES = 10

/** True when the code was entered recently enough for a sensitive action. */
export function hasFreshCode(staff: Staff) {
  return Date.now() / 1000 - staff.codeAt < FRESH_CODE_MINUTES * 60
}

/**
 * The signed-in staff member, or null. Checked against Supabase (not just the
 * cookie) and against the profiles table, so a removed person, or one whose
 * access was revoked, loses access at once. `verified` is only true after the authenticator code: the database
 * itself refuses staff reads and writes without it (see migration
 * 20261115000006_require_two_factor). Cached per request.
 */
/** A dashboard sign-in lasts at most this long; then the password and code are needed again. */
const MAX_SESSION_HOURS = 12

export const getStaff = cache(async (): Promise<Staff | null> => {
  const supabase = await staffClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) return null
  // Supabase keeps sessions alive by refreshing them; cap them at a working day.
  const { data: claims } = await supabase.auth.getClaims()
  const amr = (claims?.claims?.amr ?? []) as { method: string; timestamp: number }[]
  const signedInAt = Math.max(0, ...amr.filter((m) => m.method !== "totp").map((m) => m.timestamp))
  if (signedInAt && Date.now() / 1000 - signedInAt > MAX_SESSION_HOURS * 3600) return null
  const { data: profile } = await supabase.from("profiles").select("full_name, role, revoked, onboarded_at, must_change_password").eq("id", data.user.id).maybeSingle()
  // No profile (never invited) or access revoked by an admin: no dashboard.
  if (!profile || profile.revoked) return null
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  const hasTwoFactor = (data.user.factors ?? []).some((f) => f.status === "verified")
  return {
    id: data.user.id,
    email: data.user.email ?? "",
    name: profile.full_name || data.user.email || "Staff",
    role: profile.role as Role,
    isAdmin: profile.role === "admin" || profile.role === "superadmin",
    isSuperAdmin: profile.role === "superadmin",
    mustChangePassword: Boolean(profile.must_change_password),
    hasTwoFactor,
    verified: hasTwoFactor && aal?.currentLevel === "aal2",
    onboarded: Boolean(profile.onboarded_at),
    codeAt: Math.max(0, ...amr.filter((m) => m.method === "totp").map((m) => m.timestamp)),
  }
})

/** Where a signed-in person must go before the dashboard opens. */
export function twoFactorStep(staff: Staff): string | null {
  if (!staff.hasTwoFactor) return "/admin/two-factor/setup"
  if (!staff.verified) return "/admin/two-factor/verify"
  return null
}

/** For dashboard pages: signed in with password and authenticator code, or sent where they need to go. */
export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff()
  if (!staff) redirect("/admin/login")
  const step = twoFactorStep(staff)
  if (step) redirect(step)
  if (staff.mustChangePassword) redirect("/admin/set-password?required=1")
  return staff
}

/** For admin-only pages (admins and super admins). Editors are sent to the dashboard home. */
export async function requireAdmin(): Promise<Staff> {
  const staff = await requireStaff()
  if (!staff.isAdmin) redirect("/admin?denied=1")
  return staff
}

/** How each role is named to staff. */
export const roleLabel: Record<Role, string> = { editor: "Editor", admin: "Admin", superadmin: "Super admin" }
