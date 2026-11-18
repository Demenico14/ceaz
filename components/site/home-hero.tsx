import { home } from "@/content/home"
import { ButtonLink } from "./button-link"
import { Photo } from "./photo"

/**
 * Home hero: the promise and two clear actions on the left, a real person at
 * work on the right. The photo sits beside the text, so contrast never depends on it.
 * On phones the text and buttons come first, so "Become a member" is on the first
 * screen; the photo follows, cropped wider so it doesn't push the page down.
 */
export function HomeHero() {
  const h = home.hero
  return (
    <section className="relative overflow-hidden bg-background px-6 pt-24 pb-20 lg:px-8 lg:pt-36 lg:pb-28">
      <div aria-hidden className="absolute inset-y-0 right-0 hidden w-[38%] bg-tint lg:block" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div className="rise-soft">
          <h1 className="text-[2.25rem] leading-[1.08] sm:text-5xl sm:leading-[1.06] lg:text-[4.25rem]">{h.title}</h1>
          <p className="mt-6 max-w-[54ch] text-lg leading-relaxed text-muted-foreground lg:text-xl">{h.intro}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={h.primaryCta.href}>{h.primaryCta.label}</ButtonLink>
            <ButtonLink href={h.secondaryCta.href} variant="outline">
              {h.secondaryCta.label}
            </ButtonLink>
          </div>
          <p className="mt-8 max-w-[52ch] border-t border-border pt-5 text-[15px] text-muted-foreground">{h.note}</p>
        </div>
        <Photo
          photo={h.photo}
          priority
          className="aspect-[16/9] w-full shadow-raised sm:aspect-[16/10] lg:aspect-[4/5]"
          sizes="(max-width: 1024px) 100vw, 42vw"
        />
      </div>
    </section>
  )
}
