"use client"

import Link from "next/link"
import { resetConsent, setConsent } from "@/lib/consent"
import { cn } from "@/lib/utils"

/**
 * Cookie choices. Rendered in the server HTML as the first element on the page
 * and shown by CSS on the very first paint when no choice is stored
 * (html[data-consent="unset"], set by the inline boot script), so it never
 * waits for JavaScript. No analytics, Facebook or Google Maps content loads until the
 * visitor accepts, and "Reject" is as easy as "Accept".
 */
export function CookieBanner() {
  return (
    <div
      role="region"
      aria-labelledby="consent-title"
      className="consent-banner fixed inset-x-0 bottom-0 z-[60] p-3 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:max-w-md sm:p-0"
    >
      <div className="rise rounded-xl bg-card p-5 shadow-[0_24px_48px_-16px_rgb(35_26_25/0.45),0_2px_6px_rgb(35_26_25/0.08)] ring-1 ring-border sm:p-6">
        <h2 id="consent-title" className="text-lg">
          Your privacy choices
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-foreground/85">
          We use necessary cookies to run this site. With your permission we would also use analytics cookies and show
          our Facebook feed and office map, which let Facebook and Google set cookies.{" "}
          <Link href="/cookies" className="font-medium text-primary underline underline-offset-4">
            Read the cookie notice
          </Link>
          .
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setConsent("rejected")}
            className="min-h-12 rounded-md border border-primary/40 px-4 text-[15px] font-semibold text-primary transition-colors hover:border-primary hover:bg-tint"
          >
            Reject optional
          </button>
          <button
            type="button"
            onClick={() => setConsent("accepted")}
            className="min-h-12 rounded-md bg-primary px-4 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            Accept optional
          </button>
        </div>
      </div>
    </div>
  )
}

/** Re-opens the cookie choices so visitors can change their mind. */
export function CookieSettingsButton({ className, label = "Cookie settings" }: { className?: string; label?: string }) {
  return (
    <button type="button" onClick={resetConsent} className={cn("underline-offset-4 hover:underline", className)}>
      {label}
    </button>
  )
}
