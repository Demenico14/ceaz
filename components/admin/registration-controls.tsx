"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { deleteEventRegistrations, setRegistrationStatus } from "@/app/admin/registration-actions"
import type { ActionResult } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { propertyInput } from "./fields"
import { buttonClass } from "./ui"
import { confirmAction } from "./safety"
import { Trash } from "./icons"

const statuses = [
  { value: "registered", label: "Registered" },
  { value: "waitlisted", label: "Waiting list" },
  { value: "attended", label: "Attended" },
  { value: "cancelled", label: "Cancelled" },
]

/** A registration's status, changed in place (on the day: tick off who came). */
export function RegistrationStatus({ id, status, name, place = "t" }: { id: string; status: string; name: string; place?: string }) {
  const router = useRouter()
  const [value, setValue] = useState(status)
  const [error, setError] = useState<string | null>(null)
  const [said, setSaid] = useState("")
  const [pending, start] = useTransition()
  const fieldId = `st-${place}-${id}`
  return (
    <span className="inline-flex flex-col items-end gap-1">
      <span role="status" className="sr-only">
        {said}
      </span>
      <label className="sr-only" htmlFor={fieldId}>
        Status for {name}
      </label>
      <select
        id={fieldId}
        value={value}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value
          const before = value
          setValue(next)
          start(async () => {
            const r = await setRegistrationStatus(id, next)
            if (!r.ok) {
              setValue(before)
              setError(r.error)
            } else {
              setError(null)
              setSaid(`${name}: ${statuses.find((x) => x.value === next)?.label ?? next}`)
              router.refresh()
            }
          })
        }}
        className={cn(
          propertyInput,
          "w-auto cursor-pointer py-1 text-[13px] font-medium",
          value === "attended" && "text-ws-live-ink",
          value === "cancelled" && "text-ws-muted line-through",
          value === "waitlisted" && "text-ws-check-ink",
        )}
      >
        {statuses.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      {error && (
        <span role="alert" className="text-[13px] text-ws-danger">
          {error}
        </span>
      )}
    </span>
  )
}

/** Deletes every registration for the event, after a confirmation. Admins only. */
export function DeleteRegistrations({ eventId, count, title }: { eventId: string; count: number; title: string }) {
  const router = useRouter()
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  if (count === 0) return null
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        className={buttonClass("danger")}
        onClick={async () => {
          const ok = await confirmAction({
            title: count === 1 ? `Delete the registration for “${title}”?` : `Delete all ${count} registrations for “${title}”?`,
            body: "Names, emails and phone numbers for this event are deleted for good. Export the list first if you still need it. This can't be undone.",
            action: count === 1 ? "Delete 1 registration" : `Delete ${count} registrations`,
          })
          if (!ok) return
          start(async () => {
            const r = await deleteEventRegistrations(eventId)
            setResult(r)
            if (r.ok) router.refresh()
          })
        }}
      >
        <Trash aria-hidden className="h-4 w-4" /> Delete all registrations
      </button>
      {result && (
        <span role={result.ok ? "status" : "alert"} className={cn("text-xs", result.ok ? "text-ws-live-ink" : "text-ws-danger")}>
          {result.ok ? result.message : result.error}
        </span>
      )}
    </div>
  )
}
