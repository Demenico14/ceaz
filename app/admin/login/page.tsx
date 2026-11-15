import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { AuthCard } from "@/components/admin/auth-card"
import { SignInForm } from "@/components/admin/auth-forms"
import { getStaff } from "@/lib/admin/session"
import { supabaseConfigured } from "@/lib/supabase/env"

export const metadata: Metadata = { title: "Sign in" }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  if (supabaseConfigured() && (await getStaff())) redirect(next?.startsWith("/admin") ? next : "/admin")
  return (
    <AuthCard title={greeting()} intro="Welcome back. Sign in to keep the CEAZ website up to date.">
      <SignInForm next={next} />
    </AuthCard>
  )
}

/** "Good morning" by the time in Harare. */
function greeting() {
  const hour = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Harare" }))
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"
}
