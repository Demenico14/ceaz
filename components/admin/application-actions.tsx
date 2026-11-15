"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { deleteApplication, updateApplication, type ActionResult } from "@/app/admin/actions"
import { applicationStatuses, type ApplicationStatus } from "@/lib/admin/applications"
import { cn } from "@/lib/utils"
import { AutoGrow, propertyInput } from "./fields"
import { useUnsavedWarning } from "./result-banner"
import { buttonClass } from "./ui"
import { Trash } from "./icons"

/** Where the application stands, plus internal notes. Never shown to the applicant. */
export function ApplicationActions({
  id,
  initial,
  canDelete,
  edited,
}: {
  id: string
  initial: { status: ApplicationStatus; notes: string }
  canDelete: boolean
  edited: string | null
}) {
  const router = useRouter()
  const [v, setV] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const [confirm, setConfirm] = useState(false)
  const dirty = JSON.stringify(v) !== JSON.stringify(saved)
  useUnsavedWarning(dirty)

  return (
    <aside aria-label="Progress" className="h-fit rounded-lg bg-ws-side p-5 lg:sticky lg:top-8">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          start(async () => {
            const r = await updateApplication(id, v)
            setResult(r)
            if (r.ok) {
              setSaved(v)
              router.refresh()
            }
          })
        }}
        noValidate
      >
        <label htmlFor="app-status" className="block text-sm font-medium">
          Status
        </label>
        <select
          id="app-status"
          value={v.status}
          onChange={(e) => setV({ ...v, status: e.target.value as ApplicationStatus })}
          className={cn(propertyInput, "mt-1 cursor-pointer bg-ws-page shadow-[inset_0_0_0_1px_var(--color-ws-line)]")}
        >
          {applicationStatuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <label htmlFor="app-notes" className="mt-5 block text-sm font-medium">
          Notes for staff
        </label>
        <AutoGrow
          id="app-notes"
          value={v.notes}
          placeholder="e.g. Called on 18 Nov; invoice sent from accounts@ceaz.co.zw"
          onChange={(e) => setV({ ...v, notes: e.target.value })}
          className={cn(propertyInput, "mt-1 min-h-28 resize-none bg-ws-page leading-relaxed shadow-[inset_0_0_0_1px_var(--color-ws-line)]")}
        />

        <button type="submit" disabled={pending || !dirty} className={buttonClass("primary", "mt-4 w-full")}>
          {pending ? "Saving…" : "Save"}
        </button>
        {result && (
          <p role={result.ok ? "status" : "alert"} className={cn("mt-2 text-sm", result.ok ? "text-ws-live-ink" : "text-ws-danger")}>
            {result.ok ? result.message : result.error}
          </p>
        )}
        {edited && <p className="mt-3 text-[13px] text-ws-muted">{edited}</p>}
      </form>

      {canDelete && (
        <div className="mt-6 border-t border-ws-line pt-4 text-sm">
          {confirm ? (
            <div role="group" aria-label="Confirm delete">
              <p>Delete this application and the applicant&rsquo;s details permanently?</p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    start(async () => {
                      const r = await deleteApplication(id)
                      if (r.ok) router.replace("/admin/applications?status=all&deleted=1")
                      else setResult(r)
                    })
                  }
                  className={buttonClass("primary", "bg-ws-danger hover:bg-[#912018]")}
                >
                  Delete
                </button>
                <button type="button" autoFocus onClick={() => setConfirm(false)} className={buttonClass("quiet")}>
                  Keep
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirm(true)} className={buttonClass("danger", "-ml-3")}>
              <Trash className="h-4 w-4" aria-hidden /> Delete application
            </button>
          )}
          <p className="mt-2 text-[13px] text-ws-muted">Delete applications once the privacy notice&rsquo;s retention period has passed.</p>
        </div>
      )}
    </aside>
  )
}
