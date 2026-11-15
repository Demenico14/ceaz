"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { MapPin } from "@/components/site/icons"
import { site } from "@/content/site"
import { useConsent } from "@/lib/consent"

/**
 * Google map of the office. Like the Facebook feed, Google may set cookies and
 * sees the visitor's IP address, so the map only loads if the visitor accepted
 * optional cookies, or presses "Show map" (remembered until the browser tab is
 * closed, in sessionStorage; no cookie). Until then the
 * address and an "Open in Google Maps" link stand in for it.
 */
const SESSION_KEY = "ceaz_show_map"

export function MapEmbed({ src, className }: { src: string; className?: string }) {
  const consent = useConsent()
  const [loadOnce, setLoadOnce] = useState(false)
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore this visit's choice after hydration
      if (sessionStorage.getItem(SESSION_KEY) === "1") setLoadOnce(true)
    } catch {
      // Storage blocked: the visitor can still press "Show map".
    }
  }, [])
  const showForVisit = () => {
    setLoadOnce(true)
    try {
      sessionStorage.setItem(SESSION_KEY, "1")
    } catch {
      // Storage blocked: the map still shows on this page.
    }
  }
  // Same place as the embed's pin (its "q"), falling back to the written address.
  const query =
    new URL(src).searchParams.get("q") ??
    [...site.address.lines.filter((l) => !l.startsWith("[")), site.address.city].join(", ")
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`

  if (consent === "accepted" || loadOnce) {
    return (
      <div className={className}>
        <iframe
          title="Map showing the CEAZ office"
          src={src}
          className="h-full w-full"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    )
  }

  return (
    <div className={className}>
      <div className="flex h-full flex-col items-start justify-center gap-4 p-6 sm:p-8">
        <MapPin aria-hidden className="h-8 w-8 text-primary" />
        <p className="text-xl font-semibold">Find our office</p>
        <p className="max-w-[46ch] text-sm leading-relaxed text-muted-foreground">
          {consent === "rejected" ? (
            <>
              Showing the map lets Google set cookies on your device, and you chose to turn optional cookies off. You can
              show it for this visit only, or change your choice in the{" "}
              <Link href="/cookies" className="text-primary underline underline-offset-4">
                cookie notice
              </Link>
              .
            </>
          ) : (
            "Showing the map lets Google set cookies on your device. You can accept optional cookies in the banner, or show the map for this visit only."
          )}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={showForVisit}
            className="min-h-11 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            Show map
          </button>
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-md border border-primary/40 px-5 text-sm font-medium text-primary hover:border-primary hover:bg-tint"
          >
            Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </div>
  )
}
