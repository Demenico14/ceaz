import type { Metadata } from "next"
import { WorkspaceHeader } from "@/components/admin/ui"
import { SetPasswordForm } from "@/components/admin/auth-forms"

export const metadata: Metadata = { title: "Choose a password" }

export default function SetPasswordPage() {
  return (
    <>
      <WorkspaceHeader title="Choose a password" description="You'll use it with your email address to sign in." />
      <div className="max-w-sm">
        <SetPasswordForm />
      </div>
    </>
  )
}
