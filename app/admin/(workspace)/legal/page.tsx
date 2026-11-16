import type { Metadata } from "next"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { StatusPill, WorkspaceHeader, shortDate } from "@/components/admin/ui"
import { SettingsCrumb } from "@/components/admin/settings-crumb"

export const metadata: Metadata = { title: "Legal pages" }

/** The three legal pages. They always exist, so there is no "new" or "delete" here. */
export default async function LegalListPage() {
  const staff = await requireStaff()
  const supabase = await staffClient()
  const { data } = await supabase.from("legal_pages").select("slug, title, last_updated, is_draft").order("slug")
  const order = ["privacy", "terms", "cookies"]
  const rows = [...(data ?? [])].sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug))
  return (
    <>
      <SettingsCrumb />
      <WorkspaceHeader
        title="Legal pages"
        description={
          staff.role === "admin"
            ? "The privacy notice, terms of use and cookie notice. Have changes checked by a data protection practitioner before publishing them as final."
            : "The privacy notice, terms of use and cookie notice. Only admins can change them; you can read them here."
        }
      />
      <ul className="divide-y divide-ws-line">
        {rows.map((r) => (
          <li key={r.slug}>
            <Link href={`/admin/legal/${r.slug}`} className="group -mx-2.5 flex min-h-14 items-center gap-4 rounded-md px-2.5 py-2.5 hover:bg-ws-hover">
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium group-hover:underline group-hover:underline-offset-4">{r.title}</span>
                <span className="mt-0.5 block text-[13px] text-ws-muted">Version of {shortDate(r.last_updated)} · /{r.slug}</span>
              </span>
              {r.is_draft ? <StatusPill status="check" label="Draft notice" /> : <StatusPill status="published" label="Final" />}
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
