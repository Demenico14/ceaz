import type { Metadata } from "next"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { ButtonLink } from "@/components/site/button-link"
import { LinkCard } from "@/components/site/link-card"
import { Search } from "@/components/site/icons"
import { SiteChrome } from "@/components/site/site-chrome"

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
}

export default function NotFound() {
  return (
    <SiteChrome>
      <PageHero
        title="We can't find that page"
        intro={<p>It may have moved, or the link may be wrong. These pages might help.</p>}
      >
        <ButtonLink href="/" variant="primary">
          Go to the home page
        </ButtonLink>
      </PageHero>
      <Section>
        {/* Plain GET form: works without JavaScript, and the library picks up ?q= */}
        <form action="/labour-desk/cba-library" method="get" role="search" className="mb-12 max-w-xl">
          <label htmlFor="nf-q" className="mb-2 block text-[15px] font-medium">
            Looking for an agreement or circular? Search the CBA library
          </label>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="nf-q"
                name="q"
                type="search"
                maxLength={100}
                placeholder="e.g. 25 of 2022"
                className="min-h-12 w-full rounded-md border border-input bg-card py-2 pr-3 pl-10 text-base transition-[border-color,box-shadow] focus:border-primary focus:shadow-[0_0_0_3px_rgb(95_4_3/0.16)] focus-visible:outline-none"
              />
            </div>
            <button
              type="submit"
              className="min-h-12 rounded-md bg-primary px-6 text-base font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              Search
            </button>
          </div>
        </form>
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <li>
            <LinkCard
              href="/labour-desk/cba-library"
              title="CBA library"
              description="Agreements, amendments and circulars."
            />
          </li>
          <li>
            <LinkCard
              href="/labour-desk/wages"
              title="Wages and allowances"
              description="Minimum wages by grade and class."
            />
          </li>
          <li>
            <LinkCard href="/contact" title="Contact" description="Ask CEAZ directly." />
          </li>
        </ul>
      </Section>
    </SiteChrome>
  )
}
