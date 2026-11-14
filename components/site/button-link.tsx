import Link from "next/link"
import { ArrowRight } from "@/components/site/icons"
import { cn } from "@/lib/utils"

type Variant = "primary" | "light" | "outline" | "outline-light" | "text"

/** Buttons follow the book: 48px tall, 16px text, ~28–32px side padding, one radius everywhere, hover/pressed states. */
const base =
  "group inline-flex items-center justify-center gap-2 rounded-md text-base font-semibold transition-[background-color,color,box-shadow,transform] duration-200 ease-out active:translate-y-px"

const variants: Record<Variant, string> = {
  primary: "min-h-12 bg-primary px-7 text-primary-foreground shadow-button hover:bg-primary-hover",
  light: "min-h-12 bg-white px-7 text-primary hover:bg-tint",
  outline: "min-h-12 border border-primary/40 bg-transparent px-7 text-primary hover:border-primary hover:bg-tint",
  "outline-light": "min-h-12 border border-white/50 px-7 text-white hover:bg-white/10",
  text: "min-h-11 px-0 text-primary underline-offset-4 hover:underline",
}

/** Link styled as a button. Its text should say exactly what happens next. */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  arrow = true,
  className,
  external,
}: {
  href: string
  children: React.ReactNode
  variant?: Variant
  arrow?: boolean
  className?: string
  external?: boolean
}) {
  const content = (
    <>
      {children}
      {arrow && (
        <ArrowRight aria-hidden className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" />
      )}
    </>
  )
  const cls = cn(base, variants[variant], className)
  if (external || href.startsWith("http") || href.startsWith("mailto:")) {
    return (
      <a
        href={href}
        className={cls}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
        {href.startsWith("http") && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    )
  }
  return (
    <Link href={href} className={cls}>
      {content}
    </Link>
  )
}
