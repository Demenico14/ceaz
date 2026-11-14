import { cn } from "@/lib/utils"
import { Reveal } from "./reveal"

type Tone = "default" | "muted" | "tint" | "inverse" | "card"

const toneClass: Record<Tone, string> = {
  default: "bg-background",
  muted: "bg-muted",
  tint: "bg-tint",
  card: "bg-card",
  inverse: "inverse bg-inverse text-inverse-foreground",
}

/** A full-width page band. Generous vertical space; 24px side margins on phones. */
export function Section({
  children,
  tone = "default",
  className,
  containerClassName,
  id,
  narrow = false,
  ...rest
}: {
  children: React.ReactNode
  tone?: Tone
  className?: string
  containerClassName?: string
  id?: string
  narrow?: boolean
} & React.AriaAttributes) {
  return (
    <section id={id} className={cn("px-6 py-16 lg:px-8 lg:py-24", toneClass[tone], className)} {...rest}>
      <div className={cn("mx-auto", narrow ? "max-w-4xl" : "max-w-7xl", containerClassName)}>{children}</div>
    </section>
  )
}

/**
 * Section heading and optional intro. No kicker label above the heading:
 * the heading carries its own weight.
 */
export function SectionHeading({
  title,
  intro,
  align = "left",
  inverse = false,
  as: Heading = "h2",
  id,
  className,
}: {
  /** @deprecated Kicker labels above headings are no longer rendered. */
  eyebrow?: string
  title: string
  intro?: React.ReactNode
  align?: "left" | "center"
  inverse?: boolean
  as?: "h1" | "h2" | "h3"
  id?: string
  className?: string
}) {
  return (
    <Reveal className={cn("mb-10 lg:mb-14", align === "center" && "mx-auto max-w-2xl text-center", className)}>
      <Heading id={id} className="text-3xl lg:text-[2.75rem]">
        {title}
      </Heading>
      {intro && (
        <div
          className={cn(
            "mt-4 max-w-2xl text-lg leading-relaxed",
            align === "center" && "mx-auto",
            inverse ? "text-inverse-muted" : "text-muted-foreground",
          )}
        >
          {intro}
        </div>
      )}
    </Reveal>
  )
}
