import type { Metadata } from "next"
import { requireAdmin } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { WorkspaceHeader } from "@/components/admin/ui"
import { PeopleManager, type Person } from "@/components/admin/people-manager"
import { RoleTable } from "@/components/admin/role-table"
import { SettingsCrumb } from "@/components/admin/settings-crumb"
import { Callout } from "@/components/admin/ui"
import { Warning } from "@/components/admin/icons"

export const metadata: Metadata = { title: "People" }

/** Who can use the dashboard. Admins only. */
export default async function PeoplePage() {
  const me = await requireAdmin()
  const supabase = await staffClient()
  const { data: profiles } = await supabase.from("profiles").select("id, full_name, role, revoked, created_at").order("created_at")

  // Email addresses and last sign-in live in Supabase Auth, readable with the service key only.
  let auth: Map<string, { email: string; lastSignIn: string | null; invited: boolean; twoFactor: boolean }> | null = null
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { serviceClient } = await import("@/lib/supabase/service")
    const { data } = await serviceClient().auth.admin.listUsers({ perPage: 200 })
    auth = new Map(
      (data?.users ?? []).map((u) => [
        u.id,
        {
          email: u.email ?? "",
          lastSignIn: u.last_sign_in_at ?? null,
          invited: !u.last_sign_in_at,
          twoFactor: (u.factors ?? []).some((f) => f.status === "verified"),
        },
      ]),
    )
  }
  const people: Person[] = (profiles ?? []).map((p) => ({
    id: p.id,
    name: p.full_name || "Unnamed",
    role: p.role,
    email: auth?.get(p.id)?.email ?? (p.id === me.id ? me.email : ""),
    lastSignIn: auth?.get(p.id)?.lastSignIn ?? null,
    pending: auth?.get(p.id)?.invited ?? false,
    revoked: p.revoked,
    twoFactor: p.id === me.id ? me.hasTwoFactor : (auth?.get(p.id)?.twoFactor ?? null),
  }))

  return (
    <>
      <SettingsCrumb />
      <WorkspaceHeader
        title="People"
        description={
          me.isSuperAdmin
            ? "Who can open the dashboard. As a super admin you look after everyone's accounts: roles, access, passwords and two-step sign-in."
            : "Who can open the dashboard. Admins look after editors' accounts; a super admin looks after admins."
        }
      />
      {me.isSuperAdmin && people.filter((p) => p.role === "superadmin" && !p.revoked).length < 2 && (
        <Callout icon={Warning} tone="wait" className="mb-6">
          <strong className="font-semibold">There&rsquo;s only one super admin.</strong> Make a second trusted person a super
          admin, so someone can look after admins&rsquo; accounts and passwords if they&rsquo;re away or leave CEAZ.
        </Callout>
      )}
      <PeopleManager people={people} meId={me.id} meSuper={me.isSuperAdmin} serviceEnabled={Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)} />
      <RoleTable />
    </>
  )
}
