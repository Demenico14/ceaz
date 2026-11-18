import Link from "next/link"
import { ArrowRight, CalendarClock } from "@/components/site/icons"
import { getCurrentWageSchedule } from "@/content/wages"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * "Latest wage schedule" strip, driven by content/wages.ts.
 * `pinned` lifts it onto the bottom edge of the home hero, so the most
 * important current item is part of the first screen.
 */
export async function WageScheduleBanner({ pinned = false }: { pinned?: boolean }) {
  const s = await getCurrentWageSchedule()
  return (
    <section aria-labelledby="wage-banner-title" className={cn("px-6 lg:px-8", pinned ? "relative z-10 -mt-8 lg:-mt-12" : "pt-10 lg:pt-14")}>
      <div
        className={cn(
          "signature-edge mx-auto flex max-w-7xl flex-col gap-4 rounded-lg bg-brand-accent-soft p-5 md:flex-row md:items-center md:justify-between lg:px-7",
          pinned && "shadow-raised",
        )}
      >
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-white text-brand-accent-ink">
            <CalendarClock aria-hidden className="h-6 w-6" />
          </span>
          <div>
            <h2 id="wage-banner-title" className="text-lg">
              Latest wage schedule
            </h2>
            {s ? (
              <p className="text-[15px] text-foreground/85">
                Minimum wages effective <strong>{formatDate(s.effectiveFrom)}</strong> · Source: {s.sourceInstrument}
              </p>
            ) : (
              <p className="text-[15px] text-foreground/85">
                Current schedule to be published. We are typing up the latest NEC figures; until then, check the
                NEC&apos;s latest circular.
              </p>
            )}
          </div>
        </div>
        <Link
          href="/labour-desk/wages"
          className="group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-1 text-[15px] font-semibold text-primary hover:underline"
        >
          Wages and allowances
          <ArrowRight aria-hidden className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  )
}
