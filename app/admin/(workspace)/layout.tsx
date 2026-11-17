import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { supabaseConfigured } from "@/lib/supabase/env"
import { Sidebar } from "@/components/admin/sidebar"
import { CommandPalette } from "@/components/admin/command-palette"
import { WelcomeTour } from "@/components/admin/welcome-tour"
import { SafetyHost } from "@/components/admin/safety"
import { GuidedTourHost } from "@/components/admin/guided-tour"

/** Signed-in workspace: sidebar plus the page. Every page here needs a staff account. */
export default async function WorkspaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (!supabaseConfigured()) {
    return (
      <main className="mx-auto max-w-xl px-6 py-20">
        <h1 className="text-2xl font-bold">Connect Supabase to use the dashboard</h1>
        <p className="mt-3 text-ws-muted">
          Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (see docs/content-dashboard.md), then
          restart the site.
        </p>
      </main>
    )
  }
  const staff = await requireStaff()
  const supabase = await staffClient()
  const [{ count: newApplications }, { count: newMessages }] = await Promise.all([
    supabase.from("membership_applications").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
  ])
  return (
    <div className="lg:flex">
      <Sidebar staff={staff} newApplications={newApplications ?? 0} newMessages={newMessages ?? 0} />
      <main id="main" className="min-w-0 flex-1 px-5 pb-24 pt-8 sm:px-10 lg:px-16 lg:pt-14">
        <div className="mx-auto max-w-[920px]">{children}</div>
      </main>
      <CommandPalette isAdmin={staff.role === "admin"} />
      <SafetyHost />
      <GuidedTourHost />
      {!staff.onboarded && <WelcomeTour name={staff.name} isAdmin={staff.role === "admin"} />}
    </div>
  )
}
