"use client"

import { useSyncExternalStore } from "react"

/**
 * Cookie consent state. Stored in one first-party cookie ("ceaz_consent"),
 * which is strictly necessary to remember the choice. Nothing else is stored.
 *   "accepted" → analytics, the Facebook feed and the Google map may load
 *   "rejected" → only necessary cookies
 *   "unset"    → visitor has not chosen; show the banner
 */
export type Consent = "accepted" | "rejected" | "unset"

const COOKIE = "ceaz_consent"
const EVENT = "ceaz-consent-change"
const MAX_AGE = 60 * 60 * 24 * 180 // 180 days

function read(): Consent {
  if (typeof document === "undefined") return "unset"
  const match = document.cookie.match(/(?:^|;\s*)ceaz_consent=(accepted|rejected)/)
  return (match?.[1] as Consent) ?? "unset"
}

export function setConsent(value: Exclude<Consent, "unset">) {
  const secure = location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${COOKIE}=${value}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`
  document.documentElement.dataset.consent = value
  window.dispatchEvent(new Event(EVENT))
}

export function resetConsent() {
  document.cookie = `${COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`
  document.documentElement.dataset.consent = "unset"
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb)
  return () => window.removeEventListener(EVENT, cb)
}

/** Returns null during server render, so nothing consent-dependent renders until hydration. */
export function useConsent(): Consent | null {
  return useSyncExternalStore<Consent | null>(subscribe, read, () => null)
}
