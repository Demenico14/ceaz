"use client"

import { startTransition, useActionState, useEffect, useState } from "react"
import Link from "next/link"
import { adoptSession, requestReset, setPassword, signIn } from "@/app/admin/auth-actions"
import { PASSWORD_MAX, PASSWORD_MIN, passwordRules, passwordStrength } from "@/lib/admin/password"
import { authInput } from "./auth-card"
import { buttonClass } from "./ui"
import { ArrowRight, Check, CircleNotch, Eye, EyeSlash, Warning } from "./icons"

function Error({ message }: { message?: string }) {
  if (!message) return null
  return (
    // Keyed by the message, so a repeated mistake shakes again.
    <p key={message} role="alert" className="ws-nudge mb-5 flex gap-2 rounded-lg bg-ws-danger-soft px-3.5 py-3 text-sm text-ws-danger">
      <Warning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>{message}</span>
    </p>
  )
}

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={pending} className={buttonClass("primary", "ws-go mt-6 min-h-12 w-full rounded-lg text-[15px]")}>
      {pending ? <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {children}
      {!pending && <ArrowRight className="ws-go-arrow h-4 w-4" aria-hidden />}
    </button>
  )
}

export function SignInForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signIn, undefined)
  const [show, setShow] = useState(false)
  return (
    <form action={action} noValidate>
      <Error message={state?.error} />
      <input type="hidden" name="next" value={next ?? ""} />
      <label className="block text-sm font-medium">
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          autoFocus
          placeholder="you@example.com"
          className={`${authInput} placeholder:text-ws-muted`}
        />
      </label>
      <div className="mt-4 flex items-baseline justify-between">
        <label htmlFor="signin-password" className="text-sm font-medium">
          Password
        </label>
        <Link href="/admin/forgot-password" className="text-[13px] text-ws-muted underline-offset-4 hover:text-ws-ink hover:underline">
          Forgotten it?
        </Link>
      </div>
      <div className="relative">
        <input
          id="signin-password"
          name="password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          required
          className={`${authInput} pr-20`}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-pressed={show}
          className="absolute right-1.5 top-[calc(50%+3px)] inline-flex h-8 pointer-coarse:h-11 -translate-y-1/2 items-center gap-1 rounded px-2 text-sm text-ws-muted hover:bg-ws-hover hover:text-ws-ink"
        >
          {show ? <EyeSlash className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
          {show ? "Hide" : "Show"}
          <span className="sr-only"> password</span>
        </button>
      </div>
      <Submit pending={pending}>{pending ? "Signing in…" : "Sign in"}</Submit>
      <p className="mt-4 text-center text-[13px] text-ws-muted">Next, you&rsquo;ll be asked for the code from your authenticator app.</p>
    </form>
  )
}

export function ResetForm() {
  const [state, action, pending] = useActionState(requestReset, undefined)
  if (state?.sent) {
    return (
      <div role="status">
        <p className="text-[15px]">
          If that address has a dashboard account, a reset link is on its way. It works once and expires in an hour.
        </p>
        <Link href="/admin/login" className={buttonClass("outline", "mt-6 min-h-11 w-full")}>
          Back to sign in
        </Link>
      </div>
    )
  }
  return (
    <form action={action} noValidate>
      <Error message={state?.error} />
      <label className="block text-sm font-medium">
        Email
        <input name="email" type="email" autoComplete="username" required className={authInput} />
      </label>
      <Submit pending={pending}>{pending ? "Sending…" : "Send reset link"}</Submit>
      <p className="mt-5 text-center text-sm">
        <Link href="/admin/login" className="text-ws-muted underline underline-offset-4 hover:text-ws-ink">
          Back to sign in
        </Link>
      </p>
    </form>
  )
}

export function SetPasswordForm({ personal = [] }: { personal?: string[] }) {
  const [state, action, pending] = useActionState(setPassword, undefined)
  const [password, setPw] = useState("")
  const [confirm, setConfirm] = useState("")
  const [show, setShow] = useState(false)
  const rules = passwordRules(password, personal)
  const allMet = rules.every((r) => r.ok)
  const strength = passwordStrength(password, personal)
  const matches = confirm.length > 0 && confirm === password
  const strengthLabel = ["", "Weak", "Fair", "Strong", "Very strong"][strength]

  return (
    <form action={action} noValidate>
      <Error message={state?.error} />
      <label htmlFor="new-password" className="block text-sm font-medium">
        New password
      </label>
      <div className="relative">
        <input
          id="new-password"
          name="password"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          minLength={PASSWORD_MIN}
          maxLength={PASSWORD_MAX}
          required
          value={password}
          onChange={(e) => setPw(e.target.value)}
          aria-describedby="pw-rules pw-strength"
          aria-invalid={password.length > 0 && !allMet ? true : undefined}
          className={`${authInput} pr-20`}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-pressed={show}
          className="absolute right-1.5 top-[calc(50%+3px)] inline-flex h-8 pointer-coarse:h-11 -translate-y-1/2 items-center gap-1 rounded px-2 text-sm text-ws-muted hover:bg-ws-hover hover:text-ws-ink"
        >
          {show ? <EyeSlash className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
          {show ? "Hide" : "Show"}
          <span className="sr-only"> password</span>
        </button>
      </div>

      {/* Strength bar: four segments, filled as the password gets stronger. */}
      <div className="mt-2 flex items-center gap-3" id="pw-strength">
        <div aria-hidden className="flex flex-1 gap-1">
          {[1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                strength >= i
                  ? strength <= 1
                    ? "bg-ws-danger"
                    : strength === 2
                      ? "bg-ws-warn"
                      : "bg-ws-live-ink"
                  : "bg-ws-line"
              }`}
            />
          ))}
        </div>
        <span className="w-24 text-right text-[13px] text-ws-muted" aria-live="polite">
          {password ? strengthLabel : ""}
          {password && <span className="sr-only"> password</span>}
        </span>
      </div>

      <ul id="pw-rules" aria-label="Password rules" className="mt-3 space-y-1.5 text-[13px]">
        {rules.map((r) => (
          <li key={r.id} className={`flex items-start gap-2 ${r.ok ? "text-ws-live-ink" : "text-ws-muted"}`}>
            {r.ok ? (
              <Check weight="bold" className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
            ) : (
              <span aria-hidden className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
            )}
            <span>
              {r.label}
              <span className="sr-only">{r.ok ? ": done" : ": not yet"}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[13px] text-ws-muted">
        Tip: three or four unrelated words with a number and a symbol are strong and easy to remember, like{" "}
        <span className="whitespace-nowrap font-medium text-ws-ink">Mango-Kettle-Bridge-47!</span>. Don&rsquo;t reuse a password from another site.
      </p>

      <label htmlFor="confirm-password" className="mt-5 block text-sm font-medium">
        Type it again
      </label>
      <input
        id="confirm-password"
        name="confirm"
        type={show ? "text" : "password"}
        autoComplete="new-password"
        required
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        aria-describedby="pw-match"
        aria-invalid={confirm.length > 0 && !matches ? true : undefined}
        className={authInput}
      />
      <p id="pw-match" aria-live="polite" className={`mt-1.5 min-h-5 text-[13px] ${matches ? "text-ws-live-ink" : "text-ws-danger"}`}>
        {confirm.length === 0 ? "" : matches ? "The passwords match." : "The passwords don't match yet."}
      </p>

      <Submit pending={pending}>{pending ? "Saving…" : "Save password"}</Submit>
      {!allMet && password.length > 0 && (
        <p className="mt-2 text-center text-[13px] text-ws-muted">Meet every rule above to save.</p>
      )}
    </form>
  )
}

/** Reads a session from the link's #fragment (default Supabase emails) and hands it to the server. */
export function FragmentSession({ next }: { next: string }) {
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1))
    const access_token = hash.get("access_token")
    const refresh_token = hash.get("refresh_token")
    history.replaceState(null, "", window.location.pathname + window.location.search)
    if (!access_token || !refresh_token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the fragment is only readable after mount
      setError(hash.get("error_description") ?? "This link is incomplete or has expired.")
      return
    }
    startTransition(async () => {
      const result = await adoptSession({ access_token, refresh_token }, next)
      if (result?.error) setError(result.error)
    })
  }, [next])
  if (error) {
    return (
      <div>
        <Error message={error} />
        <Link href="/admin/login" className={buttonClass("outline", "min-h-11 w-full")}>
          Back to sign in
        </Link>
      </div>
    )
  }
  return (
    <p role="status" className="flex items-center gap-2 text-[15px] text-ws-muted">
      <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> Checking your link…
    </p>
  )
}
