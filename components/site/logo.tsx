import Image from "next/image"
import Link from "next/link"
import { site } from "@/content/site"
import { cn } from "@/lib/utils"

/**
 * The CEAZ logo (white line-art). It is drawn for the maroon brand colour,
 * so only place it on maroon (header, footer). File: /public/brand/ceaz-logo-white.png.
 */
export function Logo({ className, size = "md" }: { className?: string; size?: "md" | "lg"; inverse?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex min-h-11 shrink-0 items-center rounded-md", className)}
      aria-label={`${site.name} – home`}
    >
      <Image
        src="/brand/ceaz-logo-white.png"
        alt=""
        width={485}
        height={148}
        priority
        className={size === "lg" ? "h-14 w-auto lg:h-16" : "h-11 w-auto lg:h-12"}
      />
    </Link>
  )
}
