import { SiteHeader } from "./site-header"
import { ReadingProgressBar } from "./reading-progress"
import { SiteFooter } from "./site-footer"
import { CookieBanner } from "./cookie-banner"
import { Analytics } from "./analytics"
import { OrganizationJsonLd } from "./json-ld"
import { NavigationLoader } from "./navigation-loader"

/**
 * The public site's frame: cookie banner, header, main landmark, footer.
 * Used by app/(site)/layout.tsx and the site-wide 404 page; the content
 * dashboard (/admin) has its own frame.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* First in the page, so it is the first thing seen and the first thing a keyboard or screen reader reaches. */}
      <CookieBanner />
      <OrganizationJsonLd />
      <SiteHeader />
      <ReadingProgressBar />
      <main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">
        {children}
      </main>
      <SiteFooter />
      <NavigationLoader />
      <Analytics />
    </>
  )
}
