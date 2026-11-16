"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { inviteStaff, removeStaff, resetTwoFactor, setStaffAccess, setStaffRole, type ActionResult } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { propertyInput } from "./fields"
import { Banner } from "./list-toolbar"
import { ConfirmDialog, RowMenu, type Confirm } from "./menu"
import { buttonClass, shortDate } from "./ui"
import { ArrowCounterClockwise, CaretDown, DeviceMobile, EnvelopeSimple, Info, Prohibit, Trash, UserPlus, X } from "./icons"
import { confirmAction, withReauth } from "./safety"

export type Person = {
  id: string
  name: string
  role: "editor" | "admin"
  email: string
  lastSignIn: string | null
  pending: boolean
  revoked: boolean
  /** Authenticator app set up; null when unknown (no service key). */
  twoFactor: boolean | null
}

type Status = "active" | "invited" | "revoked"
const statusOf = (p: Person): Status => (p.revoked ? "revoked" : p.pending ? "invited" : "active")
const statusLabel: Record<Status, string> = { active: "Active", invited: "Invited", revoked: "Access revoked" }
const statusStyle: Record<Status, string> = {
  active: "bg-ws-live text-ws-live-ink",
  invited: "bg-ws-check text-ws-check-ink",
  revoked: "bg-ws-danger-soft text-ws-danger",
}

/**
 * People with dashboard access, laid out like a workspace members list: filter
 * by status, add people from the top, and each row's "⋯" menu holds the rarer
 * actions (reset two-step sign-in, revoke or restore access, remove).
 */
export function PeopleManager({ people, meId, serviceEnabled }: { people: Person[]; meId: string; serviceEnabled: boolean }) {
  const router = useRouter()
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const [adding, setAdding] = useState(false)
  const [filter, setFilter] = useState<Status | "all">("all")
  const [confirm, setConfirm] = useState<Confirm | null>(null)

  const act = (fn: () => Promise<ActionResult>, after?: () => void) =>
    start(async () => {
      const r = await withReauth(fn)
      setResult(r)
      if (r.ok) {
        after?.()
        router.refresh()
      }
    })

  const counts = { all: people.length, active: 0, invited: 0, revoked: 0 }
  for (const p of people) counts[statusOf(p)]++
  const shown = filter === "all" ? people : people.filter((p) => statusOf(p) === filter)
  const tabs: { key: Status | "all"; label: string }[] = [
    { key: "all", label: "Everyone" },
    { key: "active", label: "Active" },
    { key: "invited", label: "Invited" },
    { key: "revoked", label: "Access revoked" },
  ]

  return (
    <>
      {result && <Banner kind={result.ok ? "ok" : "error"}>{result.ok ? result.message : result.error}</Banner>}

      <div className="mb-3 flex flex-wrap items-end justify-between gap-3 border-b border-ws-line">
        <div className="-mb-px flex gap-1 overflow-x-auto" role="group" aria-label="Show">
          {tabs.map((t) =>
            t.key !== "all" && t.key !== "active" && counts[t.key] === 0 ? null : (
              <button
                key={t.key}
                type="button"
                aria-pressed={filter === t.key}
                onClick={() => setFilter(t.key)}
                className={cn(
                  "inline-flex min-h-9 pointer-coarse:min-h-11 items-center gap-1.5 whitespace-nowrap border-b-2 px-2 text-sm transition-colors",
                  filter === t.key ? "border-ws-ink font-medium text-ws-ink" : "border-transparent text-ws-muted hover:text-ws-ink",
                )}
              >
                {t.label}
                <span className="text-ws-muted tabular-nums">{counts[t.key]}</span>
              </button>
            ),
          )}
        </div>
        <button
          type="button"
          onClick={() => setAdding((a) => !a)}
          aria-expanded={adding}
          aria-controls="add-people"
          className={buttonClass("primary", "mb-2")}
        >
          <UserPlus className="h-4 w-4" aria-hidden /> Add people
        </button>
      </div>

      {adding && (
        <AddPeople
          enabled={serviceEnabled}
          busy={pending}
          onClose={() => setAdding(false)}
          onSend={(form, done) => act(() => inviteStaff(form), done)}
          errors={result && !result.ok ? (result.fields ?? {}) : {}}
        />
      )}

      <table className="w-full border-collapse text-[15px]">
        <caption className="sr-only">People with dashboard access</caption>
        <thead>
          <tr className="border-b border-ws-line text-left text-[13px] text-ws-muted">
            <th scope="col" className="py-2 pr-3 font-medium">Person</th>
            <th scope="col" className="hidden py-2 pr-3 font-medium sm:table-cell">Status</th>
            <th scope="col" className="hidden py-2 pr-3 font-medium lg:table-cell">Last signed in</th>
            <th scope="col" className="hidden py-2 pr-3 font-medium md:table-cell">Two-step sign-in</th>
            <th scope="col" className="w-32 py-2 pr-3 font-medium">Role</th>
            <th scope="col" className="w-11 py-2"><span className="sr-only">More</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ws-line">
          {shown.length === 0 && (
            <tr>
              <td colSpan={6} className="py-10 text-center text-sm text-ws-muted">No one here.</td>
            </tr>
          )}
          {shown.map((p) => {
            const me = p.id === meId
            const status = statusOf(p)
            return (
              <tr key={p.id} className="group hover:bg-ws-hover/50">
                <td className="py-2.5 pr-3">
                  <div className={cn("flex items-center gap-3", p.revoked && "opacity-60")}>
                    <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ws-select text-xs font-semibold text-primary">
                      {initials(p.name, p.email)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium">
                        {p.name}
                        {me && <span className="font-normal text-ws-muted"> (you)</span>}
                      </span>
                      <span className="block truncate text-[13px] text-ws-muted">{p.email || "Email hidden"}</span>
                    </span>
                  </div>
                  <span className={cn("mt-1.5 ml-11 inline-flex h-5 items-center rounded px-1.5 text-xs font-medium sm:hidden", statusStyle[status])}>
                    {statusLabel[status]}
                  </span>
                </td>
                <td className="hidden py-2.5 pr-3 sm:table-cell">
                  <span className={cn("inline-flex h-6 items-center rounded px-2 text-[13px] font-medium whitespace-nowrap", statusStyle[status])}>
                    {statusLabel[status]}
                  </span>
                </td>
                <td className="hidden py-2.5 pr-3 text-sm text-ws-muted lg:table-cell">
                  {p.lastSignIn ? shortDate(p.lastSignIn, { relative: true }) : p.pending ? "Not yet" : "—"}
                </td>
                <td className="hidden py-2.5 pr-3 text-sm md:table-cell">
                  {p.twoFactor === null ? (
                    <span className="text-ws-muted">—</span>
                  ) : p.twoFactor ? (
                    <span className="text-ws-live-ink">On</span>
                  ) : (
                    <span className="text-ws-muted">Not set up</span>
                  )}
                </td>
                <td className="py-2.5 pr-3">
                  {me || p.revoked ? (
                    <span className="px-2 text-sm text-ws-muted">{p.role === "admin" ? "Admin" : "Editor"}</span>
                  ) : (
                    <span className="relative block">
                      <select
                        aria-label={`Role for ${p.name}`}
                        value={p.role}
                        disabled={pending}
                        onChange={async (e) => {
                          const role = e.target.value as "editor" | "admin"
                          const ok = await confirmAction({
                            title: role === "admin" ? `Make ${p.name} an admin?` : `Make ${p.name} an editor?`,
                            body:
                              role === "admin"
                                ? "Admins can publish, delete, change legal pages and wages, and manage people."
                                : "They'll be able to write drafts but no longer publish, delete or manage people.",
                            action: role === "admin" ? "Make admin" : "Make editor",
                            danger: false,
                          })
                          if (ok) act(() => setStaffRole(p.id, role))
                        }}
                        className={cn(propertyInput, "cursor-pointer appearance-none pr-7 text-sm")}
                      >
                        <option value="editor">Editor</option>
                        <option value="admin">Admin</option>
                      </select>
                      <CaretDown aria-hidden className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ws-muted" />
                    </span>
                  )}
                </td>
                <td className="py-2.5 text-right">
                  {!me && (
                    <RowMenu
                      label={`More for ${p.name}`}
                      items={[
                        ...(p.twoFactor && serviceEnabled && !p.revoked
                          ? [
                              {
                                label: "Reset two-step sign-in",
                                Icon: DeviceMobile,
                                onSelect: () =>
                                  setConfirm({
                                    title: `Reset two-step sign-in for ${p.name}?`,
                                    body: "For a lost or replaced phone. They'll set up their authenticator app again at their next sign-in.",
                                    action: "Reset",
                                    run: () => resetTwoFactor(p.id),
                                  }),
                              },
                            ]
                          : []),
                        p.revoked
                          ? {
                              label: "Restore access",
                              Icon: ArrowCounterClockwise,
                              onSelect: () => act(() => setStaffAccess(p.id, false)),
                            }
                          : {
                              label: "Revoke access",
                              Icon: Prohibit,
                              onSelect: () =>
                                setConfirm({
                                  title: `Revoke access for ${p.name}?`,
                                  body: "They won't be able to open the dashboard from their next click. Their account and history stay, so you can restore access later.",
                                  action: "Revoke access",
                                  danger: true,
                                  run: () => setStaffAccess(p.id, true),
                                }),
                            },
                        ...(serviceEnabled
                          ? [
                              {
                                label: "Remove from dashboard",
                                Icon: Trash,
                                danger: true,
                                separated: true,
                                onSelect: () =>
                                  setConfirm({
                                    title: `Remove ${p.name}?`,
                                    body: "This deletes their account. Their past edits stay in the audit log. To invite them again later you'll send a new invitation. Use Revoke access instead if they may come back.",
                                    action: "Remove",
                                    danger: true,
                                    run: () => removeStaff(p.id),
                                  }),
                              },
                            ]
                          : []),
                      ]}
                    />
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <ConfirmDialog
        confirm={confirm}
        busy={pending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => confirm && act(confirm.run, () => setConfirm(null))}
      />
    </>
  )
}

/* ------------------------------------------------------------ add people */

function AddPeople({
  enabled,
  busy,
  errors,
  onClose,
  onSend,
}: {
  enabled: boolean
  busy: boolean
  errors: Record<string, string>
  onClose: () => void
  onSend: (form: { email: string; name: string; role: "editor" | "admin" }, done: () => void) => void
}) {
  const [form, setForm] = useState({ email: "", name: "", role: "editor" as "editor" | "admin" })
  const field = cn(propertyInput, "mt-1 bg-ws-page shadow-[inset_0_0_0_1px_var(--color-ws-line)]")
  return (
    <section id="add-people" aria-labelledby="add-people-title" className="ws-pop mb-6 rounded-lg border border-ws-line bg-ws-side p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="add-people-title" className="text-[15px] font-semibold">Add people</h2>
          <p className="mt-0.5 text-sm text-ws-muted">They get an email with a link to choose a password, then set up two-step sign-in.</p>
        </div>
        <button type="button" onClick={onClose} className={buttonClass("quiet", "w-9 px-0")}>
          <X className="h-4 w-4" aria-hidden />
          <span className="sr-only">Close</span>
        </button>
      </div>
      {!enabled && (
        <p className="mt-3 flex items-start gap-2 text-sm text-ws-check-ink">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Invitations need the server setting SUPABASE_SERVICE_ROLE_KEY. See docs/content-dashboard.md.
        </p>
      )}
      <form
        className="mt-4 grid gap-3 sm:grid-cols-[1fr_1.3fr_130px_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault()
          onSend(form, () => {
            setForm({ email: "", name: "", role: "editor" })
            onClose()
          })
        }}
        noValidate
      >
        <label className="block text-sm font-medium">
          Name
          <input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="off" aria-invalid={Boolean(errors.name) || undefined} className={field} />
        </label>
        <label className="block text-sm font-medium">
          Email
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="off" aria-invalid={Boolean(errors.email) || undefined} className={field} />
        </label>
        <label className="block text-sm font-medium">
          Role
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as "editor" | "admin" })} className={cn(field, "cursor-pointer")}>
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <button type="submit" disabled={busy || !enabled} className={buttonClass("primary")}>
          <EnvelopeSimple className="h-4 w-4" aria-hidden /> Send invitation
        </button>
      </form>
    </section>
  )
}

function initials(name: string, email: string) {
  const parts = (name === "Unnamed" ? email : name).replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?"
}
