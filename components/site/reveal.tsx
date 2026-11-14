import { cn } from "@/lib/utils"

/**
 * The template's signature motion: content fades up as it scrolls into view.
 * Pure CSS (scroll-driven animation in app/globals.css): no client JavaScript,
 * and content is always visible in browsers without support or with
 * "reduce motion" switched on. `delay` is kept for API compatibility.
 */
export function Reveal({
  children,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode
  delay?: number
  className?: string
  as?: "div" | "li"
}) {
  return (
    <Tag data-reveal="" className={cn(className)}>
      {children}
    </Tag>
  )
}
