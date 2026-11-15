import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { AuthCard } from "@/components/admin/auth-card"
import { TwoFactorVerify } from "@/components/admin/two-factor"
import { getStaff } from "@/lib/admin/session"

export const metadata: Metadata = { title: "Enter your code" }

/** The second step of every sign-in. */
export default async function TwoFactorVerifyPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const staff = await getStaff()
  if (!staff) redirect("/admin/login")
  if (!staff.hasTwoFactor) redirect("/admin/two-factor/setup")
  const { next } = await searchParams
  if (staff.verified) redirect(next?.startsWith("/admin") ? next : "/admin")
  return (
    <AuthCard title="Enter your code" intro="Open your authenticator app and type the 6-digit code for the CEAZ dashboard.">
      <TwoFactorVerify next={next?.startsWith("/admin") ? next : "/admin"} />
    </AuthCard>
  )
}
