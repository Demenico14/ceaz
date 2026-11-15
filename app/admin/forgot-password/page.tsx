import type { Metadata } from "next"
import { AuthCard } from "@/components/admin/auth-card"
import { ResetForm } from "@/components/admin/auth-forms"

export const metadata: Metadata = { title: "Reset your password" }

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Reset your password" intro="We'll email you a link to choose a new one.">
      <ResetForm />
    </AuthCard>
  )
}
