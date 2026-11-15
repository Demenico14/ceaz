"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { z } from "zod"
import { staffClient } from "@/lib/supabase/server"

/** Sign-in, password reset and set-password steps for dashboard staff. */

export type AuthState = { error?: string; sent?: boolean } | undefined

const email = z.string().trim().toLowerCase().email("Enter your email address, like name@ceaz.co.zw")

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
  const supabase = await staffClient()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error) {
    return {
      error:
        error.status === 429
          ? "Too many attempts. Wait a few minutes, then try again."
          : "That email and password don't match an account. Check them, or reset your password.",
    }
  }
  redirect(safeNext(form.get("next")))
}

export async function requestReset(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = email.safeParse(form.get("email"))
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? ""
  const supabase = await staffClient()
  // Same answer whether or not the address has an account, so nobody can probe for staff emails.
  await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${origin}/admin/auth/confirm?next=/admin/set-password` })
  return { sent: true }
}

export async function setPassword(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = z
    .object({
      password: z.string().min(10, "Use at least 10 characters"),
      confirm: z.string(),
      name: z.string().trim().max(80).optional(),
    })
    .refine((v) => v.password === v.confirm, { message: "The two passwords don't match", path: ["confirm"] })
    .safeParse({ password: form.get("password"), confirm: form.get("confirm"), name: form.get("name") || undefined })
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  const supabase = await staffClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) return { error: "This link has expired. Ask an admin to invite you again, or reset your password." }
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
  if (error) return { error: error.message.includes("weak") ? "Choose a stronger password." : `Could not set the password: ${error.message}` }
  redirect("/admin?welcome=1")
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
