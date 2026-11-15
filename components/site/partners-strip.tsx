import Image from "next/image"
import { partners, shownLogo, type Partner } from "@/content/partners"
import { cn } from "@/lib/utils"

/**
 * A partner's logo in a fixed square slot, shown beside their name. A tinted
 * block with a shimmer shows until the logo arrives, then it fades in (same
 * boot-script hook as <Photo>, see lib/consent-boot.ts). Decorative: the
 * partner's name is always written next to it, so alt is empty.
 */
export function PartnerLogo({ partner, className }: { partner: Partner; className?: string }) {
  const logo = shownLogo(partner)
  if (!logo) return null
  return (
    <span className={cn("logo-frame relative block h-14 w-20 shrink-0 p-1", className)} suppressHydrationWarning>
      <span aria-hidden className="photo-shimmer" />
      <Image
        src={logo}
        alt=""
        width={160}
        height={112}
        className="photo-main relative h-full w-full object-contain"
      />
    </span>
  )
}

/**
 * Partners as one quiet row of logos on a single white panel (logos are
 * supplied on white), name underneath. Two across on phones, four on desktop.
 * Each links to the partner's website, or their TBCZ directory profile.
 */
export function PartnersStrip() {
  return (
    <ul className="grid grid-cols-2 overflow-hidden rounded-lg bg-white shadow-card lg:grid-cols-4">
      {partners.map((p, i) => {
        const href = p.url ?? p.profile
        const cell = cn(
          "flex h-full flex-col items-center justify-start gap-3 px-4 py-6 text-center",
          href && "transition-colors hover:bg-brand-50",
        )
        const content = (
          <>
            {shownLogo(p) ? (
              <PartnerLogo partner={p} className="h-16 w-28 p-0 lg:h-20 lg:w-32" />
            ) : (
              <span className="grid h-16 place-items-center text-2xl font-bold text-primary lg:h-20">{p.shortName}</span>
            )}
            <span className="text-sm leading-snug">
              <span className="block font-semibold text-primary">{p.shortName}</span>
              <span className="mt-0.5 block text-muted-foreground">{p.name}</span>
            </span>
          </>
        )
        return (
          <li
            key={p.shortName}
            className={cn(
              "border-border",
              // Two columns on phones: a right border only when a neighbour follows,
              // a bottom border on every row but the last (works for odd counts too).
              i % 2 === 0 && i < partners.length - 1 && "border-r",
              i < partners.length - (partners.length % 2 || 2) && "border-b",
              // Four columns on desktop: the same rules for rows of four.
              i < partners.length - (partners.length % 4 || 4) ? "lg:border-b" : "lg:border-b-0",
              (i + 1) % 4 === 0 || i === partners.length - 1 ? "lg:border-r-0" : "lg:border-r",
            )}
          >
            {href ? (
              <a href={href} target="_blank" rel="noopener noreferrer" className={cell}>
                {content}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <div className={cell}>{content}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
