import type { Metadata } from "next"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { loadSetting } from "@/lib/admin/load-setting"
import { signOut } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { WorkspaceHeader, buttonClass, shortDate } from "@/components/admin/ui"
import { TourAgainButton } from "@/components/admin/tour-again"
import { SettingsGroup, type SettingsRow as Row } from "@/components/admin/settings-group"
import {
  ClockCounterClockwise,
  EnvelopeSimple,
  Phone,
  Scales,
  ShieldCheck,
  SignOut,
  UsersThree,
} from "@/components/admin/icons"

export const metadata: Metadata = { title: "Settings" }

/**
 * Settings, laid out like a workspace's settings: your account first, then
 * the website's details and the people who use the dashboard. Each row says
 * what's there now and flags what still needs doing, so the page doubles as
 * a checklist.
 */
export default async function SettingsPage() {
  const staff = await requireStaff()
  const isAdmin = staff.isAdmin
  const supabase = await staffClient()

  const [contact, { data: legal }, people, lastChange, subscribers] = await Promise.all([
    loadSetting("contact"),
    supabase.from("legal_pages").select("slug, is_draft"),
    isAdmin ? supabase.from("profiles").select("role, revoked") : Promise.resolve({ data: null }),
    isAdmin
      ? supabase.from("audit_log").select("at, actor_name").order("at", { ascending: false }).limit(1).maybeSingle()
      : Promise.resolve({ data: null }),
    isAdmin
      ? supabase.from("news_subscribers").select("id", { count: "exact", head: true }).is("unsubscribed_at", null)
      : Promise.resolve({ count: null }),
  ])

  const missing = [!contact.dpo.name && "Data Protection Officer", !contact.potrazLicence && "POTRAZ licence"].filter(Boolean) as string[]
  const drafts = (legal ?? []).filter((l) => l.is_draft).length
  const active = (people.data ?? []).filter((p) => !p.revoked)
  const admins = active.filter((p) => p.role === "admin" || p.role === "superadmin").length

  const website: Row[] = [
    {
      href: "/admin/contact-details",
      label: "Contact details",
      Icon: Phone,
      summary: [contact.emails.general, contact.phones[0], contact.officeHours].filter(Boolean).join(" · "),
      attention: missing.length ? `Add the ${missing.join(" and ")}` : undefined,
      readOnly: !isAdmin,
    },
    {
      href: "/admin/legal",
      label: "Legal pages",
      Icon: Scales,
      summary: "Privacy Policy, Terms of Use, Cookie Notice",
      attention: drafts ? `${drafts === 3 ? "All three are" : `${drafts} ${drafts === 1 ? "is" : "are"}`} still marked draft` : undefined,
      readOnly: !isAdmin,
    },
  ]
  const team: Row[] = isAdmin
    ? [
        {
          href: "/admin/people",
          label: "People",
          Icon: UsersThree,
          summary: `${active.length} ${active.length === 1 ? "person" : "people"} with access · ${admins} ${admins === 1 ? "admin" : "admins"}`,
          attention: admins < 2 ? "Add a second admin" : undefined,
        },
        {
          href: "/admin/subscribers",
          label: "News subscribers",
          Icon: EnvelopeSimple,
          summary: `${subscribers.count ?? 0} ${subscribers.count === 1 ? "person gets" : "people get"} news emails`,
        },
        {
          href: "/admin/activity",
          label: "Audit log",
          Icon: ClockCounterClockwise,
          summary: lastChange.data
            ? `Last change ${relative(lastChange.data.at)}${lastChange.data.actor_name ? ` by ${lastChange.data.actor_name}` : ""}`
            : "No changes yet",
        },
      ]
    : []

  return (
    <>
      <WorkspaceHeader title="Settings" description="Your account, the website's details, and the people who use this dashboard." />

      {/* Your account */}
      <section aria-labelledby="set-account" className="mb-12">
        <h2 id="set-account" className="sr-only">
          Your account
        </h2>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4 rounded-xl bg-ws-side p-5 sm:p-6">
          <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-ws-select text-lg font-semibold text-primary">
            {initials(staff.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2">
              <span className="text-[17px] font-semibold">{staff.name}</span>
              <span className={cn("rounded px-1.5 text-xs font-medium leading-5", isAdmin ? "bg-ws-select text-primary" : "bg-ws-draft text-ws-draft-ink")}>
                {staff.isSuperAdmin ? "Super admin" : isAdmin ? "Admin" : "Editor"}
              </span>
            </p>
            <p className="truncate text-[15px] text-ws-muted">{staff.email}</p>
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ws-live-ink">
              <ShieldCheck weight="fill" className="h-4 w-4" aria-hidden /> Two-step sign-in is on
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <TourAgainButton />
            <form action={signOut}>
              <button type="submit" className={buttonClass("quiet")}>
                <SignOut className="h-4 w-4" aria-hidden /> Sign out
              </button>
            </form>
          </div>
        </div>
        <p className="mt-2.5 px-1 text-[13px] text-ws-muted">
          {isAdmin
            ? "You publish and look after the dashboard. New phone? Ask another admin to reset your two-step sign-in."
            : "You write drafts and ask an admin to publish. New phone? Ask an admin to reset your two-step sign-in."}
        </p>
      </section>

      <SettingsGroup title="Website" rows={website} />
      {team.length > 0 && <SettingsGroup title="People and access" rows={team} />}
    </>
  )
}

function initials(name: string) {
  const parts = name.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "C"
}

/** "today", "yesterday" or the date. */
function relative(at: string) {
  const label = shortDate(at, { relative: true })
  return label === "Today" || label === "Yesterday" ? label.toLowerCase() : `on ${label}`
}
