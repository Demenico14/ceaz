import type { Metadata } from "next"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { WorkspaceHeader } from "@/components/admin/ui"
import { TourAgainButton } from "@/components/admin/tour-again"
import { CaretRight, ClockCounterClockwise, Lock, Phone, Scales, ShieldCheck, UsersThree } from "@/components/admin/icons"

export const metadata: Metadata = { title: "Settings" }

type Entry = { href: string; label: string; note: string; Icon: typeof Phone; readOnly?: boolean }

/** One place for everything that isn't day-to-day content: the website's details, people and the record of changes. */
export default async function SettingsPage() {
  const staff = await requireStaff()
  const isAdmin = staff.role === "admin"
  const groups: { title: string; entries: Entry[] }[] = [
    {
      title: "Website",
      entries: [
        { href: "/admin/contact-details", label: "Contact details", note: "Emails, phones, address, office hours, Data Protection Officer", Icon: Phone, readOnly: !isAdmin },
        { href: "/admin/legal", label: "Legal pages", note: "Privacy Policy, Terms of Use, Cookie Notice", Icon: Scales, readOnly: !isAdmin },
      ],
    },
    ...(isAdmin
      ? [
          {
            title: "People and access",
            entries: [
              { href: "/admin/people", label: "People", note: "Add people, set roles, revoke access, reset two-step sign-in", Icon: UsersThree },
              { href: "/admin/activity", label: "Audit log", note: "Every change: who, what and when", Icon: ClockCounterClockwise },
            ],
          },
        ]
      : []),
  ]

  return (
    <>
      <WorkspaceHeader title="Settings" description="The website's details, the people who use this dashboard, and your own account." />

      {groups.map((g) => (
        <section key={g.title} aria-labelledby={`set-${g.title}`} className="mb-10">
          <h2 id={`set-${g.title}`} className="mb-1 border-b border-ws-line pb-2 text-lg font-semibold">
            {g.title}
          </h2>
          <ul className="divide-y divide-ws-line">
            {g.entries.map(({ href, label, note, Icon, readOnly }) => (
              <li key={href}>
                <Link href={href} className="group -mx-2.5 flex min-h-16 items-center gap-4 rounded-md px-2.5 py-2.5 hover:bg-ws-hover">
                  <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ws-side text-ws-muted group-hover:text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-[15px] font-medium">
                      {label}
                      {readOnly && (
                        <span className="inline-flex items-center gap-1 text-[13px] font-normal text-ws-muted">
                          <Lock className="h-3.5 w-3.5" aria-hidden /> Read only
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-[13px] text-ws-muted">{note}</span>
                  </span>
                  <CaretRight className="h-4 w-4 shrink-0 text-ws-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="set-account" className="mb-10">
        <h2 id="set-account" className="mb-3 border-b border-ws-line pb-2 text-lg font-semibold">
          Your account
        </h2>
        <dl className="space-y-0.5 text-[15px]">
          {[
            ["Name", staff.name],
            ["Email", staff.email],
            ["Role", isAdmin ? "Admin: publishes and looks after the dashboard" : "Editor: writes drafts and asks an admin to publish"],
          ].map(([k, v]) => (
            <div key={k} className="grid gap-1 py-1.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-3">
              <dt className="text-ws-muted">{k}</dt>
              <dd className="min-w-0 break-words">{v}</dd>
            </div>
          ))}
          <div className="grid gap-1 py-1.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-3">
            <dt className="text-ws-muted">Two-step sign-in</dt>
            <dd className="flex items-center gap-1.5 text-ws-live-ink">
              <ShieldCheck className="h-4 w-4" aria-hidden /> On
              <span className="text-ws-muted">· New phone? Ask {isAdmin ? "another" : "an"} admin to reset it.</span>
            </dd>
          </div>
        </dl>
        <div className="mt-5">
          <TourAgainButton />
        </div>
      </section>
    </>
  )
}
