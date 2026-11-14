"use client"

import { useEffect, useRef, useState } from "react"
import { Facebook } from "@/components/site/icons"
import { site } from "@/content/site"
import { useConsent } from "@/lib/consent"

/**
 * Facebook Page Plugin (official iframe version: no SDK script).
 *  - No Page URL in content/site.ts → a "Follow us on Facebook" card.
 *  - Page URL set → the iframe loads only once scrolled into view, and only if
 *    the visitor accepted optional cookies (Facebook sets its own cookies).
 *    Otherwise a button lets the visitor load it for this visit.
 */
export function FacebookFeed({ height = 560 }: { height?: number }) {
  const pageUrl = site.social.facebook
  const consent = useConsent()
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  const [loadOnce, setLoadOnce] = useState(false)

  useEffect(() => {
    if (!pageUrl || !ref.current) return
    const el = ref.current
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true)
          io.disconnect()
        }
      },
      { rootMargin: "200px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [pageUrl])

  if (!pageUrl) return <FollowCard />

  const allowed = consent === "accepted" || loadOnce
  const src =
    "https://www.facebook.com/plugins/page.php?" +
    new URLSearchParams({
      href: pageUrl,
      tabs: "timeline",
      width: "500",
      height: String(height),
      small_header: "true",
      adapt_container_width: "true",
      hide_cover: "false",
      show_facepile: "false",
    }).toString()

  return (
    <div ref={ref} className="w-full max-w-[500px]" style={{ minHeight: height }}>
      {inView && allowed ? (
        <iframe
          title="CEAZ Facebook posts"
          src={src}
          width="100%"
          height={height}
          style={{ border: "none", overflow: "hidden" }}
          loading="lazy"
          allow="encrypted-media"
        />
      ) : (
        <div
          className="flex h-full flex-col items-start justify-center gap-4 rounded-lg bg-card shadow-card p-8"
          style={{ minHeight: height }}
        >
          <Facebook aria-hidden className="h-8 w-8 stroke-[1.25] text-primary" />
          <p className="font-semibold text-2xl">Our latest Facebook posts</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Showing this feed lets Facebook set cookies on your device. You can accept optional cookies in the banner,
            or load it just this once.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setLoadOnce(true)}
              className="min-h-11 bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Show Facebook posts
            </button>
            <a
              href={pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center border border-border px-5 text-sm font-medium hover:bg-muted"
            >
              Open on Facebook<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      )}
    </div>
  )
}

function FollowCard() {
  return (
    <div className="flex w-full max-w-[500px] flex-col items-start gap-4 rounded-lg bg-card shadow-card p-8">
      <Facebook aria-hidden className="h-8 w-8 stroke-[1.25] text-primary" />
      <p className="font-semibold text-2xl">Follow us on Facebook</p>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Our Facebook Page is coming soon. It will carry wage gazette alerts, event dates and industry news.
      </p>
      <p className="text-sm">
        <span className="rounded-md border border-dashed border-brand-accent bg-brand-accent-soft px-1.5 py-0.5 text-warning">
          [CEAZ to supply: Facebook Page URL]
        </span>
      </p>
    </div>
  )
}
