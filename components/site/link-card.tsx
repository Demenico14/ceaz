import Link from "next/link"
import { ArrowRight } from "@/components/site/icons"
import { cn } from "@/lib/utils"

type IconType = React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>

/** A clickable card: white, soft shadow, lifts on hover. The whole card is the link. */
export function LinkCard({
  href,
  title,
  description,
  icon: Icon,
  className,
  external,
}: {
  href: string
  title: string
  description?: React.ReactNode
  icon?: IconType
  /** @deprecated not rendered */
  eyebrow?: string
  className?: string
  external?: boolean
}) {
  const inner = (
    <>
      {Icon && (
        <span className="row-span-2 grid h-11 w-11 place-items-center rounded-md bg-tint text-primary sm:mb-5">
          <Icon aria-hidden className="h-6 w-6" />
        </span>
      )}
      <h3 className="flex items-start justify-between gap-3 text-xl">
        {title}
        <ArrowRight
          aria-hidden
          className="mt-1 h-5 w-5 shrink-0 text-primary transition-transform duration-200 group-hover:translate-x-1"
        />
      </h3>
      {description && <p className="mt-2 leading-relaxed text-muted-foreground">{description}</p>}
    </>
  )
  // With an icon, phones get a short row (icon beside the text) so a stack of cards stays scannable.
  const cls = cn(
    "card-link group h-full p-6 lg:p-7",
    Icon ? "grid grid-cols-[2.75rem_1fr] content-start gap-x-4 sm:flex sm:flex-col" : "flex flex-col",
    className,
  )
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {inner}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    )
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  )
}
