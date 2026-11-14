import { photos, type Photo as PhotoData } from "@/content/images"
import { ButtonLink } from "./button-link"
import { Photo } from "./photo"
import { Reveal } from "./reveal"

/** Closing call to action on the dark green band, with a person who leads the eye to the buttons. */
export function CtaBand({
  title = "Join the employers' voice in hospitality",
  body = "Membership gives you a say in industry bargaining and direct access to CEAZ's labour guidance.",
  primary = { label: "Become a member", href: "/membership#apply" },
  secondary = { label: "Contact us", href: "/contact" },
  photo = photos.waitress,
}: {
  title?: string
  body?: string
  primary?: { label: string; href: string }
  secondary?: { label: string; href: string } | null
  photo?: PhotoData | null
}) {
  return (
    <section className="inverse bg-inverse px-6 py-16 text-inverse-foreground lg:px-8 lg:py-24">
      <div
        className={
          photo
            ? "mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16"
            : "mx-auto max-w-3xl text-center"
        }
      >
        {photo && <Photo photo={photo} className="aspect-[4/3] w-full" sizes="(max-width: 1024px) 100vw, 40vw" />}
        <Reveal>
          <h2 className="text-3xl lg:text-[2.75rem]">{title}</h2>
          <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-inverse-muted">{body}</p>
          <div
            className={
              photo ? "mt-8 flex flex-col gap-3 sm:flex-row" : "mt-8 flex flex-col justify-center gap-3 sm:flex-row"
            }
          >
            <ButtonLink href={primary.href} variant="light">
              {primary.label}
            </ButtonLink>
            {secondary && (
              <ButtonLink href={secondary.href} variant="outline-light">
                {secondary.label}
              </ButtonLink>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
