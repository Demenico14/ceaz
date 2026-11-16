import { cn } from "@/lib/utils"
import { Check } from "./icons"

const STEPS = ["Choose a password", "Set up two-step sign-in", "Quick tour"] as const

/** Where a new person is in getting started: password, then two-step sign-in, then the tour. */
export function OnboardingSteps({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol aria-label="Getting started" className="mb-6 flex items-center gap-2 text-[13px]">
      {STEPS.map((label, i) => {
        const done = i < current
        const now = i === current
        return (
          <li key={label} className="flex min-w-0 items-center gap-2" aria-current={now ? "step" : undefined}>
            <span
              aria-hidden
              className={cn(
                "grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums",
                done ? "bg-ws-live text-ws-live-ink" : now ? "bg-primary text-primary-foreground" : "bg-ws-side text-ws-muted",
              )}
            >
              {done ? <Check weight="bold" className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={cn("truncate", now ? "font-semibold text-ws-ink" : "text-ws-muted", !now && "hidden sm:inline")}>
              {label}
              <span className="sr-only">{done ? " (done)" : now ? " (now)" : ""}</span>
            </span>
            {i < STEPS.length - 1 && <span aria-hidden className="h-px w-4 shrink-0 bg-ws-line-strong sm:w-6" />}
          </li>
        )
      })}
    </ol>
  )
}
