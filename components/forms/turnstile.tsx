"use client"

import { useEffect, useRef } from "react"

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  reset: (id: string) => void
  remove: (id: string) => void
}
declare global {
  interface Window {
    turnstile?: TurnstileApi
    __ceazTurnstile?: Promise<TurnstileApi>
  }
}

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"

/** Loads Cloudflare's script once per page. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  window.__ceazTurnstile ??= new Promise((resolve, reject) => {
    const s = document.createElement("script")
    s.src = SCRIPT
    s.async = true
    s.defer = true
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile unavailable")))
    s.onerror = () => reject(new Error("Turnstile unavailable"))
    document.head.appendChild(s)
  })
  return window.__ceazTurnstile
}

/**
 * Cloudflare Turnstile inside a form (see lib/turnstile.ts). Invisible for
 * almost everyone: it only shows a one-click check when a visitor looks like a
 * bot. Adds the hidden "cf-turnstile-response" field the server checks.
 * Renders nothing when no site key is set.
 *
 * `resetKey`: pass the form's last result; after each send the token is used
 * up, so the widget fetches a fresh one.
 */
export function Turnstile({ action, resetKey }: { action: string; resetKey?: unknown }) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)

  useEffect(() => {
    if (!siteKey || !box.current) return
    let cancelled = false
    loadTurnstile()
      .then((t) => {
        if (cancelled || !box.current || widget.current) return
        widget.current = t.render(box.current, {
          sitekey: siteKey,
          action,
          appearance: "interaction-only",
          theme: "light",
          language: "en",
          "refresh-expired": "auto",
        })
      })
      .catch(() => {
        // Script blocked or offline: the server lets the form through and relies on the other checks.
      })
    return () => {
      cancelled = true
      if (widget.current) window.turnstile?.remove(widget.current)
      widget.current = null
    }
  }, [siteKey, action])

  useEffect(() => {
    if (widget.current && resetKey !== undefined) window.turnstile?.reset(widget.current)
  }, [resetKey])

  if (!siteKey) return null
  return <div ref={box} className="min-h-0 empty:hidden [&_iframe]:max-w-full" aria-label="Security check" role="group" />
}
