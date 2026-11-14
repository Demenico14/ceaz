import Link from "next/link"
import { ArrowRight, GraduationCap, Handshake, Landmark, Scale, Store, Users } from "@/components/site/icons"
import type { Service } from "@/content/services"
import { Reveal } from "./reveal"
import { Text } from "./text"

const icons = { Handshake, Scale, Store, Users, Landmark, GraduationCap }

/** Which contact-form subject each service's "Ask CEAZ" link pre-selects. */
const contactSubjectFor: Record<string, string> = {
  "labour-relations": "labour-desk",
  "sme-compliance": "labour-desk",
  "workforce-pensions": "labour-desk",
  training: "events",
}

/**
 * Services as a scannable list (icon + label + one line), not a grid of
 * identical cards. `detailed` adds the points and availability notes.
 */
export function ServicesList({ services, detailed = false }: { services: Service[]; detailed?: boolean }) {
  return (
    <ul className={detailed ? "divide-y divide-border border-y border-border" : "grid gap-x-10 sm:grid-cols-2"}>
      {services.map((s) => {
        const Icon = icons[s.icon]
        return (
          <Reveal
            as="li"
            key={s.slug}
            className={
              detailed
                ? "grid gap-4 py-8 md:grid-cols-[56px_1fr_1fr] md:gap-8 lg:py-10"
                : "flex gap-4 border-t border-border py-5"
            }
          >
            <span
              id={s.slug}
              className="grid h-11 w-11 shrink-0 scroll-mt-28 place-items-center rounded-md bg-tint text-primary"
            >
              <Icon aria-hidden className="h-6 w-6" />
            </span>
            <div>
              <h3 className="text-lg lg:text-xl">{s.title}</h3>
              <p className="mt-1 leading-relaxed text-muted-foreground">{s.summary}</p>
              {detailed && s.availability && (
                <p className="mt-3 text-sm">
                  <Text value={s.availability} />
                </p>
              )}
              {detailed && (
                <Link
                  href={`/contact?subject=${contactSubjectFor[s.slug] ?? "general"}`}
                  className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Ask CEAZ about this
                  <span className="sr-only">: {s.title}</span>
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
              )}
            </div>
            {detailed && (
              <ul className="space-y-2 md:pt-1">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-3 text-[15px]">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {p}
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        )
      })}
    </ul>
  )
}
