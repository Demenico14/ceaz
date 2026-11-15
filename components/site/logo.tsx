import Image from "next/image"
import Link from "next/link"
import { site } from "@/content/site"
import { cn } from "@/lib/utils"

/**
 * The CEAZ logo (white line-art). It is drawn for the maroon brand colour,
 * so only place it on maroon (header, footer). File: /public/brand/ceaz-logo-white.png.
 */
export function Logo({
  className,
  size = "md",
  priority = false,
}: {
  className?: string
  size?: "md" | "lg"
  /** Only the header logo: it is on the first screen of every page. */
  priority?: boolean
}) {
  // Width and height match the largest size shown (lg:h-12 / lg:h-16), so the
  // browser fetches a ~400px file for sharp screens instead of a 1080px one.
  const [width, height] = size === "lg" ? [210, 64] : [158, 48]
  return (
    <Link
      href="/"
      className={cn("inline-flex min-h-11 shrink-0 items-center rounded-md", className)}
      aria-label={`${site.name} – home`}
    >
      <Image
        src="/brand/ceaz-logo-white.png"
        alt=""
        width={width}
        height={height}
        priority={priority}
        className={size === "lg" ? "h-14 w-auto lg:h-16" : "h-11 w-auto lg:h-12"}
      />
    </Link>
  )
}
