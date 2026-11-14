"use client"

import Script from "next/script"
import { useConsent } from "@/lib/consent"

/**
 * Loads an analytics script ONLY after the visitor accepts optional cookies.
 * Off by default: nothing loads unless NEXT_PUBLIC_ANALYTICS_SRC is set.
 * Written for a Plausible-style script tag; adjust for another provider.
 */
export function Analytics() {
  const consent = useConsent()
  const src = process.env.NEXT_PUBLIC_ANALYTICS_SRC
  const domain = process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN
  if (!src || consent !== "accepted") return null
  return <Script src={src} data-domain={domain || undefined} strategy="afterInteractive" />
}
