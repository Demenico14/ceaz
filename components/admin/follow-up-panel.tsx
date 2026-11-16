"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { deleteApplication, deleteMessage, updateApplication, updateMessage, type ActionResult } from "@/app/admin/actions"
import { applicationStatuses, messageStatuses } from "@/lib/admin/applications"
import { cn } from "@/lib/utils"
import { AutoGrow, propertyInput } from "./fields"
import { useUnsavedWarning } from "./result-banner"
import { buttonClass } from "./ui"
import { Trash } from "./icons"
import { withReauth } from "./safety"

const kinds = {
  application: {
    statuses: applicationStatuses,
    update: updateApplication,
    remove: deleteApplication,
    back: "/admin/applications?status=all&deleted=1",
    deleteQuestion: "Delete this application and the applicant\u2019s details permanently?",
    deleteLabel: "Delete application",
    notesHint: "e.g. Called on 18 Nov; invoice sent from accounts@ceaz.co.zw",
  },
  message: {
    statuses: messageStatuses,
    update: updateMessage,
    remove: deleteMessage,
    back: "/admin/messages?status=all&deleted=1",
    deleteQuestion: "Delete this message and the sender\u2019s details permanently?",
    deleteLabel: "Delete message",
    notesHint: "e.g. Replied by email on 18 Nov with the wage circular",
  },
} as const

/** Where an application or message stands, plus internal notes. Never shown to the person who sent it. */
export function FollowUpPanel({
  kind,
  id,
  initial,
  canDelete,
  edited,
}: {
  kind: keyof typeof kinds
  id: string
  initial: { status: string; notes: string }
  canDelete: boolean
  edited: string | null
}) {
  const k = kinds[kind]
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
            const r = await k.update(id, v as never)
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
          onChange={(e) => setV({ ...v, status: e.target.value })}
          className={cn(propertyInput, "mt-1 cursor-pointer bg-ws-page shadow-[inset_0_0_0_1px_var(--color-ws-line)]")}
        >
          {k.statuses.map((s) => (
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
          placeholder={k.notesHint}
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
              <p>{k.deleteQuestion}</p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    start(async () => {
                      const r = await withReauth(() => k.remove(id))
                      if (r.ok) router.replace(k.back)
                      else setResult(r)
                    })
                  }
                  className={buttonClass("primary", "bg-ws-danger hover:bg-ws-danger-hover")}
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
              <Trash className="h-4 w-4" aria-hidden /> {k.deleteLabel}
            </button>
          )}
          <p className="mt-2 text-[13px] text-ws-muted">Delete once the privacy notice&rsquo;s retention period has passed.</p>
        </div>
      )}
    </aside>
  )
}
