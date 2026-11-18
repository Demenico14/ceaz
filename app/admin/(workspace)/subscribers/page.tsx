import type { Metadata } from "next"
import { requireAdmin } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { WorkspaceHeader, shortDate } from "@/components/admin/ui"
import { SettingsCrumb } from "@/components/admin/settings-crumb"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "News subscribers" }

const sourceLabel: Record<string, string> = { membership: "Membership application", contact: "Contact form" }

/**
 * Who gets the news emails: everyone who ticked "Send me CEAZ news and wage
 * alerts" on the membership or contact form. People leave with the
 * Unsubscribe link in every email. Admins only (it's personal data).
 */
export default async function SubscribersPage() {
  await requireAdmin()
  const supabase = await staffClient()
  const { data } = await supabase
    .from("news_subscribers")
    .select("id, email, name, source, subscribed_at, unsubscribed_at")
    .order("subscribed_at", { ascending: false })
    .limit(1000)
  const rows = data ?? []
  const active = rows.filter((r) => !r.unsubscribed_at).length

  return (
    <>
      <SettingsCrumb />
      <WorkspaceHeader
        title="News subscribers"
        description={`${active} ${active === 1 ? "person gets" : "people get"} CEAZ news emails. People join by ticking "Send me CEAZ news and wage alerts" on the membership or contact form, and leave with the Unsubscribe link in every email. After you publish a news story, the dashboard asks whether to email it to them.`}
      />
      <table className="w-full border-collapse text-[15px]">
        <caption className="sr-only">News subscribers</caption>
        <thead>
          <tr className="border-b border-ws-line text-left text-[13px] text-ws-muted">
            <th scope="col" className="py-2 pr-3 font-medium">Person</th>
            <th scope="col" className="hidden py-2 pr-3 font-medium md:table-cell">Signed up from</th>
            <th scope="col" className="hidden py-2 pr-3 font-medium sm:table-cell">Since</th>
            <th scope="col" className="py-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ws-line">
          {rows.length === 0 && (
            <tr>
              <td colSpan={4} className="py-10 text-center text-sm text-ws-muted">
                No one yet. When someone ticks the news box on a form, they appear here.
              </td>
            </tr>
          )}
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="py-2.5 pr-3">
                <span className={cn("block truncate font-medium", r.unsubscribed_at && "text-ws-muted")}>{r.name || r.email}</span>
                {r.name && <span className="block truncate text-[13px] text-ws-muted">{r.email}</span>}
              </td>
              <td className="hidden py-2.5 pr-3 text-sm text-ws-muted md:table-cell">{sourceLabel[r.source] ?? r.source}</td>
              <td className="hidden py-2.5 pr-3 text-sm text-ws-muted sm:table-cell">{shortDate(r.subscribed_at)}</td>
              <td className="py-2.5">
                <span
                  className={cn(
                    "inline-flex h-6 items-center rounded px-2 text-[13px] font-medium whitespace-nowrap",
                    r.unsubscribed_at ? "bg-ws-draft text-ws-draft-ink" : "bg-ws-live text-ws-live-ink",
                  )}
                >
                  {r.unsubscribed_at ? "Unsubscribed" : "Subscribed"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
