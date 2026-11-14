import { AlertTriangle, Info, FileWarning, CheckCircle2 } from "@/components/site/icons"
import { cn } from "@/lib/utils"

type Kind = "info" | "warning" | "draft" | "success"

const styles: Record<Kind, { box: string; icon: string; Icon: typeof Info }> = {
  info: { box: "bg-info-soft", icon: "text-info", Icon: Info },
  warning: { box: "bg-warning-soft", icon: "text-warning", Icon: AlertTriangle },
  draft: {
    box: "bg-brand-accent-soft border border-dashed border-brand-accent",
    icon: "text-brand-accent-ink",
    Icon: FileWarning,
  },
  success: { box: "bg-success-soft", icon: "text-success", Icon: CheckCircle2 },
}

/** Callout for summaries, disclaimers and draft warnings. Icon + text, never colour alone. */
export function Notice({
  kind = "info",
  title,
  children,
  className,
}: {
  kind?: Kind
  title?: string
  children: React.ReactNode
  className?: string
}) {
  const { box, icon, Icon } = styles[kind]
  return (
    <div role="note" className={cn("flex gap-4 rounded-lg p-5 text-[15px] leading-relaxed lg:p-6", box, className)}>
      <Icon aria-hidden className={cn("mt-0.5 h-6 w-6 shrink-0", icon)} />
      <div className="space-y-1">
        {title && <p className="font-semibold text-foreground">{title}</p>}
        <div className="text-foreground/85 [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4">
          {children}
        </div>
      </div>
    </div>
  )
}
