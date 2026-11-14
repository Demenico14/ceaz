import { MessageCircle } from "@/components/site/icons"
import { site } from "@/content/site"
import { cn } from "@/lib/utils"

/** WhatsApp click-to-chat (https://wa.me/<number>). Shows a placeholder until the number is set in content/site.ts. */
export function WhatsAppButton({ message, className }: { message?: string; className?: string }) {
  const number = site.whatsappNumber
  const cls = cn(
    "inline-flex min-h-11 items-center justify-center gap-3 px-8 py-4 text-[15px] font-semibold",
    className,
  )
  if (!number) {
    return (
      <span
        className={cn(
          cls,
          "rounded-md border border-dashed border-brand-accent bg-brand-accent-soft text-brand-accent-ink",
        )}
      >
        <MessageCircle aria-hidden className="h-5 w-5" />
        WhatsApp: {site.whatsappDisplay}
      </span>
    )
  }
  const href = `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(cls, "bg-success text-white hover:bg-success/90")}
    >
      <MessageCircle aria-hidden className="h-5 w-5" />
      Chat on WhatsApp
      <span className="sr-only"> (opens WhatsApp in a new tab)</span>
    </a>
  )
}
