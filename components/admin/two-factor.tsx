"use client"

import { useActionState, useEffect, useState, useTransition } from "react"
import { cancelSignIn, confirmTwoFactorSetup, startTwoFactorSetup, verifyTwoFactor, type EnrolState } from "@/app/admin/auth-actions"
import { authInput } from "./auth-card"
import { buttonClass } from "./ui"
import { CircleNotch } from "./icons"
import { OpeningDashboard } from "./opening-dashboard"

function Problem({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p key={message} role="alert" className="ws-nudge mb-4 rounded-lg bg-ws-danger-soft px-3.5 py-3 text-sm text-ws-danger">
      {message}
    </p>
  )
}

/** One-time code field: digits only, the phone's code keyboard, and autofill from password managers. */
function CodeInput({ name = "code", value, onChange }: { name?: string; value?: string; onChange?: (v: string) => void }) {
  return (
    <label className="block text-sm font-medium">
      6-digit code
      <input
        name={name}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9 ]*"
        maxLength={7}
        required
        autoFocus
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value.replace(/[^\d ]/g, "")) : undefined}
        className={`${authInput} text-center text-2xl font-semibold tracking-[0.35em] tabular-nums`}
      />
    </label>
  )
}

function CancelLink() {
  return (
    <form action={cancelSignIn} className="mt-5 text-center">
      <button type="submit" className="text-sm text-ws-muted underline underline-offset-4 hover:text-ws-ink">
        Cancel and sign out
      </button>
    </form>
  )
}

export function TwoFactorSetup({ next }: { next: string }) {
  const [enrol, setEnrol] = useState<EnrolState | null>(null)
  const [codeValue, setCode] = useState("")
  const [error, setError] = useState<string>()
  const [showKey, setShowKey] = useState(false)
  const [pending, start] = useTransition()

  useEffect(() => {
    startTwoFactorSetup().then(setEnrol)
  }, [])

  if (!enrol) {
    return (
      <p role="status" className="flex items-center gap-2 text-[15px] text-ws-muted">
        <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> Preparing your code…
      </p>
    )
  }
  if (enrol.error || !enrol.factorId) {
    return (
      <>
        <Problem message={enrol.error ?? "Could not start setup."} />
        <CancelLink />
      </>
    )
  }

  return (
    <div>
      <ol className="space-y-5 text-[15px]">
        <li>
          <p className="font-medium">1. Install an authenticator app</p>
          <p className="mt-1 text-ws-muted">Google Authenticator or Microsoft Authenticator, free from your phone&rsquo;s app store.</p>
        </li>
        <li>
          <p className="font-medium">2. Scan this code with the app</p>
          {/* Supabase returns the QR code as an SVG data URL. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={enrol.qr}
            alt="QR code to add the CEAZ dashboard to your authenticator app"
            width={184}
            height={184}
            className="mt-3 rounded-lg border border-ws-line bg-white p-2"
          />
          <button
            type="button"
            onClick={() => setShowKey((v) => !v)}
            aria-expanded={showKey}
            className="mt-2 text-sm text-ws-muted underline underline-offset-4 hover:text-ws-ink"
          >
            {showKey ? "Hide the setup key" : "Can't scan? Type a key instead"}
          </button>
          {showKey && (
            <p className="mt-2 break-all rounded-md bg-ws-side px-3 py-2 font-mono text-sm tracking-wider" aria-label="Setup key">
              {enrol.secret?.replace(/(.{4})/g, "$1 ").trim()}
            </p>
          )}
        </li>
        <li>
          <p className="font-medium">3. Type the code the app shows</p>
        </li>
      </ol>
      <OpeningDashboard show={pending} />
      <form
        className="mt-3"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          start(async () => {
            const r = await confirmTwoFactorSetup(enrol.factorId!, codeValue, next)
            if (r?.error) setError(r.error)
          })
        }}
      >
        <Problem message={error} />
        <CodeInput value={codeValue} onChange={setCode} />
        <button type="submit" disabled={pending} className={buttonClass("primary", "mt-5 min-h-12 w-full rounded-lg text-[15px]")}>
          {pending && <CircleNotch className="h-4 w-4 animate-spin" aria-hidden />}
          {pending ? "Checking…" : "Turn on and continue"}
        </button>
      </form>
      <p className="mt-4 text-[13px] text-ws-muted">Lost your phone later? An admin can reset this from People.</p>
      <CancelLink />
    </div>
  )
}

export function TwoFactorVerify({ next }: { next: string }) {
  const [state, action, pending] = useActionState(verifyTwoFactor, undefined)
  return (
    <>
      <OpeningDashboard show={pending} />
      <form action={action} noValidate>
        <Problem message={state?.error} />
        <input type="hidden" name="next" value={next} />
        <CodeInput />
        <button type="submit" disabled={pending} className={buttonClass("primary", "mt-5 min-h-12 w-full rounded-lg text-[15px]")}>
          {pending && <CircleNotch className="h-4 w-4 animate-spin" aria-hidden />}
          {pending ? "Checking…" : "Sign in"}
        </button>
      </form>
      <p className="mt-4 text-[13px] text-ws-muted">No phone to hand, or a new phone? Ask an admin to reset your two-step sign-in.</p>
      <CancelLink />
    </>
  )
}
