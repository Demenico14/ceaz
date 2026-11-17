import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { AuthCard } from "@/components/admin/auth-card"
import { SetPasswordForm } from "@/components/admin/auth-forms"
import { getStaff } from "@/lib/admin/session"

export const metadata: Metadata = { title: "Choose a password" }

/** After an invitation or reset link: choose a password, then (first time) set up the authenticator app. */
export default async function SetPasswordPage() {
  const staff = await getStaff()
  if (!staff) redirect("/admin/login")
  return (
    <AuthCard
      title={staff.mustChangePassword ? "Choose your own password" : "Choose a password"}
      intro={
        staff.mustChangePassword
          ? "You signed in with a temporary password from a super admin. Choose your own now; only you will know it."
          : "You'll use it with your email address, and a code from your phone, to sign in."
      }
    >
      <SetPasswordForm personal={[staff.name, staff.email]} />
    </AuthCard>
  )
}
