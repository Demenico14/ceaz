import type { Metadata } from "next"
import { requireAdmin } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { WorkspaceHeader } from "@/components/admin/ui"
import { PeopleManager, type Person } from "@/components/admin/people-manager"

export const metadata: Metadata = { title: "People" }

/** Who can use the dashboard. Admins only. */
export default async function PeoplePage() {
  const me = await requireAdmin()
  const supabase = await staffClient()
  const { data: profiles } = await supabase.from("profiles").select("id, full_name, role, created_at").order("created_at")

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
    twoFactor: p.id === me.id ? me.hasTwoFactor : (auth?.get(p.id)?.twoFactor ?? null),
  }))

  return (
    <>
      <WorkspaceHeader
        title="People"
        description="Who can sign in to the dashboard. Editors write and update content. Admins can also put wage schedules live, delete things and manage people."
      />
      <PeopleManager people={people} meId={me.id} serviceEnabled={Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)} />
    </>
  )
}
