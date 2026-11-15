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
    <AuthCard title="Sign in" intro="For CEAZ staff who update the website.">
      <SignInForm next={next} />
    </AuthCard>
  )
}
