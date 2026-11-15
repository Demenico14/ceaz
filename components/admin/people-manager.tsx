"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { inviteStaff, removeStaff, resetTwoFactor, setStaffRole, type ActionResult } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { propertyInput } from "./fields"
import { buttonClass, shortDate } from "./ui"
import { EnvelopeSimple, Info } from "./icons"

export type Person = {
  id: string
  name: string
  role: "editor" | "admin"
  email: string
  lastSignIn: string | null
  pending: boolean
  /** Authenticator app set up; null when unknown (no service key). */
  twoFactor: boolean | null
}

export function PeopleManager({ people, meId, serviceEnabled: invitesEnabled }: { people: Person[]; meId: string; serviceEnabled: boolean }) {
  const router = useRouter()
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const [form, setForm] = useState({ email: "", name: "", role: "editor" as "editor" | "admin" })
  const [removing, setRemoving] = useState<string | null>(null)
  const errors = result && !result.ok ? (result.fields ?? {}) : {}

  const act = (fn: () => Promise<ActionResult>, after?: () => void) =>
    start(async () => {
      const r = await fn()
      setResult(r)
      if (r.ok) {
        after?.()
        router.refresh()
      }
    })

  return (
    <>
      {result && (
        <p role={result.ok ? "status" : "alert"} className={cn("mb-6 rounded-md px-3.5 py-2.5 text-sm", result.ok ? "bg-ws-live text-ws-live-ink" : "bg-[#fdecea] text-ws-danger")}>
          {result.ok ? result.message : result.error}
        </p>
      )}

      <table className="w-full border-collapse text-[15px]">
        <caption className="sr-only">Dashboard users</caption>
        <thead>
          <tr className="border-b border-ws-line text-left text-[13px] text-ws-muted">
            <th scope="col" className="py-2 pr-3 font-medium">Name</th>
            <th scope="col" className="hidden py-2 pr-3 font-medium sm:table-cell">Last signed in</th>
            <th scope="col" className="hidden py-2 pr-3 font-medium md:table-cell">Two-step sign-in</th>
            <th scope="col" className="w-36 py-2 pr-3 font-medium">Role</th>
            <th scope="col" className="w-24 py-2"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ws-line">
          {people.map((p) => (
            <tr key={p.id}>
              <td className="py-3 pr-3">
                <span className="block font-medium">
                  {p.name}
                  {p.id === meId && <span className="font-normal text-ws-muted"> (you)</span>}
                </span>
                <span className="block text-[13px] text-ws-muted">{p.email || "Email hidden"}</span>
              </td>
              <td className="hidden py-3 pr-3 text-sm text-ws-muted sm:table-cell">
                {p.pending ? "Invited, not signed in yet" : p.lastSignIn ? shortDate(p.lastSignIn, { relative: true }) : "—"}
              </td>
              <td className="hidden py-3 pr-3 text-sm md:table-cell">
                {p.twoFactor === null ? (
                  <span className="text-ws-muted">—</span>
                ) : p.twoFactor ? (
                  <span className="flex flex-wrap items-center gap-x-2">
                    <span className="text-ws-live-ink">On</span>
                    {p.id !== meId && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => act(() => resetTwoFactor(p.id))}
                        className="text-[13px] text-ws-muted underline underline-offset-4 hover:text-ws-ink"
                      >
                        Reset<span className="sr-only"> two-step sign-in for {p.name}</span>
                      </button>
                    )}
                  </span>
                ) : (
                  <span className="text-ws-check-ink">Not set up yet</span>
                )}
              </td>
              <td className="py-3 pr-3">
                {p.id === meId ? (
                  <span className="px-2 text-sm">{p.role === "admin" ? "Admin" : "Editor"}</span>
                ) : (
                  <select
                    aria-label={`Role for ${p.name}`}
                    value={p.role}
                    disabled={pending}
                    onChange={(e) => act(() => setStaffRole(p.id, e.target.value as "editor" | "admin"))}
                    className={cn(propertyInput, "cursor-pointer text-sm")}
                  >
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>
                )}
              </td>
              <td className="py-3 text-right">
                {p.id !== meId &&
                  (removing === p.id ? (
                    <span className="flex justify-end gap-1">
                      <button type="button" disabled={pending} onClick={() => act(() => removeStaff(p.id), () => setRemoving(null))} className={buttonClass("primary", "bg-ws-danger hover:bg-[#912018]")}>
                        Remove
                      </button>
                      <button type="button" autoFocus onClick={() => setRemoving(null)} className={buttonClass("quiet")}>
                        Keep
                      </button>
                    </span>
                  ) : (
                    <button type="button" onClick={() => setRemoving(p.id)} className={buttonClass("danger")}>
                      Remove<span className="sr-only"> {p.name}</span>
                    </button>
                  ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <section aria-labelledby="invite-title" className="mt-12 rounded-lg bg-ws-side p-5 sm:p-6">
        <h2 id="invite-title" className="text-lg font-semibold">
          Invite someone
        </h2>
        <p className="mt-1 text-sm text-ws-muted">They get an email with a link to choose their password.</p>
        {!invitesEnabled && (
          <p className="mt-3 flex items-start gap-2 text-sm text-ws-check-ink">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            Invitations need the server setting SUPABASE_SERVICE_ROLE_KEY. See docs/content-dashboard.md.
          </p>
        )}
        <form
          className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_140px_auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault()
            act(() => inviteStaff(form), () => setForm({ email: "", name: "", role: "editor" }))
          }}
          noValidate
        >
          <label className="block text-sm font-medium">
            Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="off" aria-invalid={Boolean(errors.name) || undefined} className={cn(propertyInput, "mt-1 bg-ws-page shadow-[inset_0_0_0_1px_var(--color-ws-line)]")} />
          </label>
          <label className="block text-sm font-medium">
            Email
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="off" aria-invalid={Boolean(errors.email) || undefined} className={cn(propertyInput, "mt-1 bg-ws-page shadow-[inset_0_0_0_1px_var(--color-ws-line)]")} />
          </label>
          <label className="block text-sm font-medium">
            Role
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as "editor" | "admin" })} className={cn(propertyInput, "mt-1 cursor-pointer bg-ws-page shadow-[inset_0_0_0_1px_var(--color-ws-line)]")}>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <button type="submit" disabled={pending || !invitesEnabled} className={buttonClass("primary", "min-h-9")}>
            <EnvelopeSimple className="h-4 w-4" aria-hidden /> Send invitation
          </button>
        </form>
      </section>
    </>
  )
}
