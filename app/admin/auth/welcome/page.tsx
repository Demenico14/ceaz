import type { Metadata } from "next"
import { AuthCard } from "@/components/admin/auth-card"
import { FragmentSession } from "@/components/admin/auth-forms"

export const metadata: Metadata = { title: "Signing you in" }

export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  return (
    <AuthCard title="Welcome">
      <FragmentSession next={next?.startsWith("/admin") ? next : "/admin/set-password"} />
    </AuthCard>
  )
}
