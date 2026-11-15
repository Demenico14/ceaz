import "server-only"
import { cache } from "react"
import { redirect } from "next/navigation"
import { staffClient } from "@/lib/supabase/server"

export type Role = "editor" | "admin"
export type Staff = { id: string; email: string; name: string; role: Role }

/**
 * The signed-in staff member, or null. Checked against Supabase (not just the
 * cookie) and against the profiles table, so a removed person loses access at
 * once. Cached per request.
 */
export const getStaff = cache(async (): Promise<Staff | null> => {
  const supabase = await staffClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) return null
  const { data: profile } = await supabase.from("profiles").select("full_name, role").eq("id", data.user.id).maybeSingle()
  if (!profile) return null
  return {
    id: data.user.id,
    email: data.user.email ?? "",
    name: profile.full_name || data.user.email || "Staff",
    role: profile.role as Role,
  }
})

/** For dashboard pages: the staff member, or off to the sign-in page. */
export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff()
  if (!staff) redirect("/admin/login")
  return staff
}

/** For admin-only pages. Editors are sent to the dashboard home. */
export async function requireAdmin(): Promise<Staff> {
  const staff = await requireStaff()
  if (staff.role !== "admin") redirect("/admin?denied=1")
  return staff
}
