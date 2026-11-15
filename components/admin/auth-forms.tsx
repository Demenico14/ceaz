"use client"

import { startTransition, useActionState, useEffect, useState } from "react"
import Link from "next/link"
import { adoptSession, requestReset, setPassword, signIn } from "@/app/admin/auth-actions"
import { authInput } from "./auth-card"
import { buttonClass } from "./ui"
import { CircleNotch } from "./icons"

function Error({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="mb-4 rounded-md bg-[#fdecea] px-3 py-2.5 text-sm text-ws-danger">
      {message}
    </p>
  )
}

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={pending} className={buttonClass("primary", "mt-6 min-h-11 w-full text-[15px]")}>
      {pending && <CircleNotch className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

export function SignInForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signIn, undefined)
  return (
    <form action={action} noValidate>
      <Error message={state?.error} />
      <input type="hidden" name="next" value={next ?? ""} />
      <label className="block text-sm font-medium">
        Email
        <input name="email" type="email" autoComplete="username" required className={authInput} />
      </label>
      <label className="mt-4 block text-sm font-medium">
        Password
        <input name="password" type="password" autoComplete="current-password" required className={authInput} />
      </label>
      <Submit pending={pending}>{pending ? "Signing in…" : "Sign in"}</Submit>
      <p className="mt-5 text-center text-sm">
        <Link href="/admin/forgot-password" className="text-ws-muted underline underline-offset-4 hover:text-ws-ink">
          Forgotten your password?
        </Link>
      </p>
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

export function SetPasswordForm() {
  const [state, action, pending] = useActionState(setPassword, undefined)
  return (
    <form action={action} noValidate>
      <Error message={state?.error} />
      <label className="block text-sm font-medium">
        New password
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={10}
          required
          aria-describedby="pw-hint"
          className={authInput}
        />
      </label>
      <p id="pw-hint" className="mt-1.5 text-sm text-ws-muted">
        At least 10 characters. A short phrase is easier to remember.
      </p>
      <label className="mt-4 block text-sm font-medium">
        Type it again
        <input name="confirm" type="password" autoComplete="new-password" required className={authInput} />
      </label>
      <Submit pending={pending}>{pending ? "Saving…" : "Save password"}</Submit>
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
