import Image from "next/image"
import { cn } from "@/lib/utils"

/** CEAZ's plate mark with a slow, utensil-like orbit to signal loading. */
export function BreathingLoader({
  label = "Loading…",
  size = "md",
  className,
}: {
  label?: string
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  const px = size === "lg" ? 88 : size === "sm" ? 36 : 64

  return (
    <div role="status" aria-live="polite" className={cn("ceaz-loader flex flex-col items-center gap-4", className)}>
      <span className="ceaz-loader-stage relative grid place-items-center" style={{ width: px + 20, height: px + 20 }}>
        <span aria-hidden className="ceaz-loader-orbit absolute inset-0 rounded-full" />
        <Image
          src="/brand/icon-512.png"
          alt=""
          width={px}
          height={px}
          className="ceaz-loader-mark relative rounded-full"
        />
      </span>
      <span className={size === "sm" ? "sr-only" : "text-[15px] font-medium text-muted-foreground"}>{label}</span>
    </div>
  )
}

/** Small breathing dot for use inside buttons (e.g. while a form sends). */
export function BreathingDot({ className }: { className?: string }) {
  return <span aria-hidden className={cn("breathe inline-block h-2.5 w-2.5 rounded-full bg-current", className)} />
}
