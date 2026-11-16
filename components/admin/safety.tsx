"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { confirmIdentity, type ActionResult } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { buttonClass } from "./ui"
import { CircleNotch, ShieldCheck, Warning } from "./icons"

/**
 * Two safety nets used across the dashboard:
 * - confirmAction(): "Are you sure?" before anything is deleted or removed.
 * - withReauth(): for sensitive actions, asks for a fresh authenticator code
 *   when the server says it's needed, then retries the action once.
 * Both are drawn by <SafetyHost />, mounted once in the dashboard layout.
 */

type ConfirmOptions = {
  title: string
  body?: string
  /** The button, e.g. "Delete story". */
  action: string
  /** Red button for anything that can't be undone (the default). */
  danger?: boolean
}
type Pending<T, R> = { options: T; resolve: (value: R) => void }

let showConfirm: ((p: Pending<ConfirmOptions, boolean>) => void) | null = null
let showReauth: ((p: Pending<null, boolean>) => void) | null = null

/** Asks "Are you sure?". Resolves true only if they press the action button. */
export function confirmAction(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (!showConfirm) return resolve(window.confirm(`${options.title}\n\n${options.body ?? ""}`))
    showConfirm({ options, resolve })
  })
}

/**
 * Runs a sensitive action. If the server asks to confirm it's you, shows the
 * code box; after a correct code, runs the action again.
 */
export async function withReauth(run: () => Promise<ActionResult>): Promise<ActionResult> {
  const first = await run()
  if (first.ok || !("reauth" in first) || !first.reauth) return first
  const confirmed = await new Promise<boolean>((resolve) => (showReauth ? showReauth({ options: null, resolve }) : resolve(false)))
  if (!confirmed) return { ok: false, error: "Cancelled. Nothing was changed." }
  return run()
}

export function SafetyHost() {
  const [confirm, setConfirm] = useState<Pending<ConfirmOptions, boolean> | null>(null)
  const [reauth, setReauth] = useState<Pending<null, boolean> | null>(null)
  useEffect(() => {
    showConfirm = setConfirm
    showReauth = setReauth
    return () => {
      showConfirm = null
      showReauth = null
    }
  }, [])
  return (
    <>
      <ConfirmDialog pending={confirm} onDone={(ok) => (confirm?.resolve(ok), setConfirm(null))} />
      <ReauthDialog pending={reauth} onDone={(ok) => (reauth?.resolve(ok), setReauth(null))} />
    </>
  )
}

/** Opens a native <dialog> while `open` is true: focus stays inside, Esc cancels. */
function useModal(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return ref
}

const panel =
  "ws-pop m-auto w-[min(440px,calc(100vw-32px))] rounded-xl border border-ws-line bg-ws-page p-0 text-ws-ink shadow-[0_2px_6px_rgb(0_0_0/0.06),0_24px_60px_-20px_rgb(0_0_0/0.35)] backdrop:bg-black/30"

function ConfirmDialog({ pending, onDone }: { pending: Pending<ConfirmOptions, boolean> | null; onDone: (ok: boolean) => void }) {
  const ref = useModal(Boolean(pending))
  const o = pending?.options
  const danger = o?.danger ?? true
  return (
    <dialog
      ref={ref}
      aria-labelledby="sure-title"
      aria-describedby="sure-body"
      onCancel={(e) => {
        e.preventDefault()
        onDone(false)
      }}
      onClick={(e) => e.target === ref.current && onDone(false)}
      className={panel}
    >
      {o && (
        <div className="p-6">
          <div className="flex gap-3.5">
            <span aria-hidden className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full", danger ? "bg-ws-danger-soft text-ws-danger" : "bg-ws-check text-ws-check-ink")}>
              <Warning weight="fill" className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 id="sure-title" className="text-[17px] font-semibold leading-snug text-pretty">
                {o.title}
              </h2>
              <p id="sure-body" className="mt-1.5 text-sm leading-relaxed text-ws-muted text-pretty">
                {o.body ?? (danger ? "This can't be undone." : "")}
              </p>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" autoFocus onClick={() => onDone(false)} className={buttonClass("outline")}>
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onDone(true)}
              className={buttonClass("primary", danger ? "bg-ws-danger hover:bg-ws-danger-hover" : undefined)}
            >
              {o.action}
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}

function ReauthDialog({ pending, onDone }: { pending: Pending<null, boolean> | null; onDone: (ok: boolean) => void }) {
  const ref = useModal(Boolean(pending))
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, start] = useTransition()
  const close = (ok: boolean) => {
    setCode("")
    setError(null)
    onDone(ok)
  }
  const submit = () =>
    start(async () => {
      const r = await confirmIdentity(code)
      if (r.ok) close(true)
      else setError(r.error)
    })
  return (
    <dialog
      ref={ref}
      aria-labelledby="reauth-title"
      aria-describedby="reauth-body"
      onCancel={(e) => {
        e.preventDefault()
        close(false)
      }}
      className={panel}
    >
      {pending && (
        <form
          className="p-6"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-ws-select text-primary">
            <ShieldCheck weight="fill" className="h-5 w-5" />
          </span>
          <h2 id="reauth-title" className="mt-3 text-[17px] font-semibold">
            Confirm it&rsquo;s you
          </h2>
          <p id="reauth-body" className="mt-1.5 text-sm leading-relaxed text-ws-muted text-pretty">
            This is a sensitive change. Enter the 6-digit code from your authenticator app. You won&rsquo;t be asked again for the
            next 10 minutes.
          </p>
          <label htmlFor="reauth-code" className="sr-only">
            6-digit code
          </label>
          <input
            id="reauth-code"
            autoFocus
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/[^\d ]/g, ""))
              setError(null)
            }}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? "reauth-error" : undefined}
            placeholder="123 456"
            className="mt-4 h-12 w-full rounded-lg border border-ws-line bg-ws-page px-4 text-center font-mono text-xl tracking-[0.3em] placeholder:text-ws-muted focus:border-primary focus:outline-none aria-[invalid=true]:border-ws-danger"
          />
          {error && (
            <p id="reauth-error" role="alert" className="mt-2 text-sm text-ws-danger">
              {error}
            </p>
          )}
          <p className="mt-3 text-[13px] text-ws-muted">Lost or replaced your phone? Ask an admin to reset your two-step sign-in from People.</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => close(false)} className={buttonClass("outline")}>
              Cancel
            </button>
            <button type="submit" disabled={busy || code.replace(/\D/g, "").length !== 6} className={buttonClass("primary")}>
              {busy && <CircleNotch className="h-4 w-4 animate-spin" aria-hidden />} Confirm
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
}
