import { Facebook } from "@/components/site/icons"
import { site } from "@/content/site"
import { cn } from "@/lib/utils"

/** Facebook icon link from site settings. Shows a "coming soon" note until the Page URL is set
 * (full-strength text: dimming it failed contrast). */
export function FacebookLink({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const url = site.social.facebook
  if (!url) {
    return (
      <span
        className={cn("inline-flex items-center gap-2 p-2", className)}
        title="CEAZ Facebook Page coming soon"
      >
        <Facebook aria-hidden className="h-5 w-5 stroke-[1.5]" />
        <span className={withLabel ? "text-sm" : "sr-only"}>Facebook Page coming soon</span>
      </span>
    )
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 p-2 transition-opacity hover:opacity-70",
        className,
      )}
    >
      <Facebook aria-hidden className="h-5 w-5 stroke-[1.5]" />
      <span className={withLabel ? "text-sm" : "sr-only"}>CEAZ on Facebook (opens in a new tab)</span>
    </a>
  )
}
