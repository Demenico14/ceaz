import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { AuthCard } from "@/components/admin/auth-card"
import { TwoFactorSetup } from "@/components/admin/two-factor"
import { OnboardingSteps } from "@/components/admin/onboarding-steps"
import { getStaff } from "@/lib/admin/session"

export const metadata: Metadata = { title: "Set up two-step sign-in" }

/** Required once for every staff member: link an authenticator app. */
export default async function TwoFactorSetupPage({ searchParams }: { searchParams: Promise<{ next?: string; welcome?: string }> }) {
  const staff = await getStaff()
  if (!staff) redirect("/admin/login")
  if (staff.hasTwoFactor) redirect(staff.verified ? "/admin" : "/admin/two-factor/verify")
  const { next, welcome } = await searchParams
  return (
    <AuthCard
      title="Set up two-step sign-in"
      intro="To protect the website, every sign-in needs your password and a 6-digit code from an app on your phone. This takes about a minute, once."
    >
      {welcome && <OnboardingSteps current={1} />}
      <TwoFactorSetup next={next?.startsWith("/admin") ? next : "/admin"} />
    </AuthCard>
  )
}
