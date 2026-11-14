import Image from "next/image"
import { cn } from "@/lib/utils"

/**
 * Loading indicator: the CEAZ spoon-and-fork mark gently breathes in and out
 * (scale and opacity, about 1.6s per breath). With "reduce motion" switched on
 * it only fades softly. Pure CSS, so it costs no JavaScript.
 */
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
    <div role="status" aria-live="polite" className={cn("loader-appear flex flex-col items-center gap-4", className)}>
      <span className="breathe relative grid place-items-center" style={{ width: px, height: px }}>
        <span aria-hidden className="breathe-halo absolute inset-0 rounded-full bg-primary/15" />
        <Image src="/brand/ceaz-mark.png" alt="" width={px} height={px} className="relative rounded-full" />
      </span>
      <span className={size === "sm" ? "sr-only" : "text-[15px] font-medium text-muted-foreground"}>{label}</span>
    </div>
  )
}

/** Small breathing dot for use inside buttons (e.g. while a form sends). */
export function BreathingDot({ className }: { className?: string }) {
  return <span aria-hidden className={cn("breathe inline-block h-2.5 w-2.5 rounded-full bg-current", className)} />
}
