"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { z } from "zod"
import { staffClient } from "@/lib/supabase/server"
import { getStaff, twoFactorStep } from "@/lib/admin/session"
import { clientIp, rateLimit } from "@/lib/rate-limit"
import { passwordProblem } from "@/lib/admin/password"

/** Sign-in, password reset and set-password steps for dashboard staff. */

export type AuthState = { error?: string; sent?: boolean } | undefined

const email = z.string().trim().toLowerCase().email("Enter your email address, like name@example.com")

/** Only paths inside the dashboard are followed after sign-in. */
function safeNext(value: FormDataEntryValue | null) {
  const v = typeof value === "string" ? value : ""
  return v.startsWith("/admin") && !v.startsWith("//") ? v : "/admin"
}

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = z
    .object({ email, password: z.string().min(1, "Enter your password") })
    .safeParse({ email: form.get("email"), password: form.get("password") })
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  // Slow down password guessing: per connection and per account (Supabase adds its own limits).
  const ip = await clientIp()
  if (!rateLimit(`login-ip:${ip}`, 10, 15 * 60_000).ok || !rateLimit(`login-email:${parsed.data.email}`, 5, 15 * 60_000).ok) {
    return { error: "Too many sign-in attempts. Wait 15 minutes, then try again, or reset your password." }
  }
  const supabase = await staffClient()
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error) {
    return {
      error:
        error.status === 429
          ? "Too many attempts. Wait a few minutes, then try again."
          : "That email and password don't match an account. Check them, or reset your password.",
    }
  }
  // Password alone never opens the dashboard: next comes the authenticator code (or setting one up).
  const staff = await getStaff()
  if (!staff) {
    // Right password but access revoked: say so, so they know whom to ask.
    const { data: me } = await supabase.from("profiles").select("revoked").eq("id", data.user.id).maybeSingle()
    await supabase.auth.signOut()
    if (me?.revoked) return { error: "Your access to the dashboard has been turned off. Ask a CEAZ admin if you need it back." }
    return { error: "That email and password don't match an account. Check them, or reset your password." }
  }
  const next = safeNext(form.get("next"))
  const step = twoFactorStep(staff)
  redirect(step ? `${step}?next=${encodeURIComponent(next)}` : next)
}

export async function requestReset(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = email.safeParse(form.get("email"))
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  if (!rateLimit(`reset:${await clientIp()}`, 5, 60 * 60_000).ok) return { sent: true }
  // The link's address comes from the site's own setting, never from the request (a forged
  // Origin header could otherwise point reset links elsewhere). Local copies use their own host.
  const h = await headers()
  const origin = (
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.NODE_ENV === "production" ? "" : `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host") ?? "localhost:3000"}`)
  ).replace(/\/$/, "")
  const supabase = await staffClient()
  // Same answer whether or not the address has an account, so nobody can probe for staff emails.
  await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${origin}/admin/auth/confirm?next=/admin/set-password` })
  return { sent: true }
}

export async function setPassword(_: AuthState, form: FormData): Promise<AuthState> {
  const password = String(form.get("password") ?? "")
  const confirm = String(form.get("confirm") ?? "")
  const supabase = await staffClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) return { error: "This link has expired. Ask an admin to invite you again, or reset your password." }
  if (!rateLimit(`set-password:${data.user.id}`, 10, 15 * 60_000).ok) {
    return { error: "Too many attempts. Wait 15 minutes, then try again." }
  }

  // The password standard (lib/admin/password.ts), checked here as well as in the browser.
  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", data.user.id).maybeSingle()
  const problem = passwordProblem(password, [profile?.full_name ?? "", data.user.email ?? ""])
  if (problem) return { error: problem }
  if (password !== confirm) return { error: "The two passwords don't match" }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    if (/different from the old/i.test(error.message)) return { error: "Choose a password you haven't used here before." }
    if (/weak|pwned|leaked|breach/i.test(error.message)) {
      return { error: "That password has appeared in a public data breach, so it isn't safe. Choose another." }
    }
    return { error: `Could not set the password: ${error.message}` }
  }
  // Clears "choose a new password" after a temporary one from a super admin. Done by the
  // server only after the password really changed, so it can't be skipped by calling the API.
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { serviceClient } = await import("@/lib/supabase/service")
    await serviceClient().from("profiles").update({ must_change_password: false }).eq("id", data.user.id).eq("must_change_password", true)
  }
  const staff = await getStaff()
  redirect(staff && !staff.hasTwoFactor ? "/admin/two-factor/setup?welcome=1" : "/admin?welcome=1")
}

/* ------------------------------------------------------------ two-factor sign-in (authenticator app) */

export type EnrolState = { factorId?: string; qr?: string; secret?: string; error?: string }

/** Starts setting up an authenticator app: returns the QR code to scan. */
export async function startTwoFactorSetup(): Promise<EnrolState> {
  const staff = await getStaff()
  if (!staff) return { error: "Sign in first." }
  if (staff.hasTwoFactor) return { error: "Two-step sign-in is already set up. Ask an admin to reset it if you lost your phone." }
  const supabase = await staffClient()
  // Clear half-finished attempts, so only one app is ever pending.
  const { data: factors } = await supabase.auth.mfa.listFactors()
  for (const f of factors?.all ?? []) {
    if (f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id })
  }
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: `Authenticator ${new Date().toISOString().slice(0, 10)}`,
    issuer: "CEAZ dashboard",
  })
  if (error || !data) return { error: `Could not start setup: ${error?.message ?? "unknown error"}` }
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret }
}

const code = z
  .string()
  .transform((v) => v.replace(/\s/g, ""))
  .pipe(z.string().regex(/^\d{6}$/, "Enter the 6-digit code from your authenticator app"))

/** Confirms the first code from the newly added app, which also completes this sign-in. */
export async function confirmTwoFactorSetup(factorId: string, input: string, next?: string): Promise<{ error?: string }> {
  const staff = await getStaff()
  if (!staff) return { error: "Sign in first." }
  const parsed = code.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  if (!rateLimit(`mfa:${staff.id}`, 8, 10 * 60_000).ok) return { error: "Too many attempts. Wait 10 minutes, then try again." }
  const supabase = await staffClient()
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: parsed.data })
  if (error) return { error: "That code didn't match. Check the time on your phone is set automatically, then try the newest code." }
  redirect(safeNext(next ?? null))
}

/** The second step of every sign-in: the current code from the authenticator app. */
export async function verifyTwoFactor(_: AuthState, form: FormData): Promise<AuthState> {
  const staff = await getStaff()
  if (!staff) return { error: "Your session has ended. Sign in again." }
  const parsed = code.safeParse(form.get("code"))
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  if (!rateLimit(`mfa:${staff.id}`, 8, 10 * 60_000).ok) {
    return { error: "Too many attempts. Wait 10 minutes, then try again." }
  }
  const supabase = await staffClient()
  const { data } = await supabase.auth.mfa.listFactors()
  const factor = data?.totp?.find((f) => f.status === "verified")
  if (!factor) redirect("/admin/two-factor/setup")
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: parsed.data })
  if (error) return { error: "That code didn't match. Try the newest code from your authenticator app." }
  redirect(safeNext(form.get("next")))
}

/** Leave the two-factor step and sign out completely. */
export async function cancelSignIn() {
  const supabase = await staffClient()
  await supabase.auth.signOut()
  redirect("/admin/login")
}

/**
 * Invitation and reset links that arrive with the session in the address's
 * #fragment (Supabase's default email templates). The browser passes the two
 * tokens here; the session is stored in a secure cookie.
 */
export async function adoptSession(tokens: { access_token: string; refresh_token: string }, next: string) {
  const supabase = await staffClient()
  const { error } = await supabase.auth.setSession(tokens)
  if (error) return { error: "This link has expired or was already used. Ask an admin to invite you again." }
  redirect(safeNext(next))
}
