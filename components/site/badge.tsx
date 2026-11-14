import { cn } from "@/lib/utils"

type Tone = "neutral" | "primary" | "accent" | "success" | "warning"

const tones: Record<Tone, string> = {
  neutral: "bg-muted text-foreground",
  primary: "bg-primary text-primary-foreground",
  accent: "bg-brand-accent-soft text-brand-accent-ink",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[13px] font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
