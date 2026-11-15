import type { Metadata } from "next"
import { AuthCard } from "@/components/admin/auth-card"
import { ResetForm } from "@/components/admin/auth-forms"

export const metadata: Metadata = { title: "Reset your password" }

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Forgotten your password?" intro="It happens. Enter your email and we'll send you a link to choose a new one.">
      <ResetForm />
    </AuthCard>
  )
}
