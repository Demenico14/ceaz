import Link from "next/link"
import { footerNav, legalNav } from "@/content/navigation"
import { cipf, necCatering, site, telHref } from "@/content/site"
import { Logo } from "./logo"
import { FacebookLink } from "./facebook-link"
import { Text } from "./text"
import { CookieSettingsButton } from "./cookie-banner"
import { getContact } from "@/content/site-settings"

/** The template's dark four-column footer, rebuilt from content files. */
export async function SiteFooter() {
  const contact = await getContact()
  const year = new Date().getFullYear()
  return (
    <footer id="site-footer" className="inverse bg-inverse-deep text-inverse-foreground">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
        <div className="mb-12 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-2 lg:mb-16 lg:grid-cols-4 lg:gap-8">
          <div className="col-span-2 md:col-span-2 lg:col-span-1">
            <Logo size="lg" className="-ml-1" />
            <p className="mt-5 text-lg font-semibold tracking-wide">{site.slogan}</p>
            <p className="mt-2 text-sm leading-relaxed text-inverse-muted">
              The employer party to the National Employment Council for the Catering Industry.
            </p>
            <ul className="mt-4 text-[15px]">
              <li className="flex flex-wrap items-baseline gap-x-2">
                <a
                  href={`mailto:${contact.emails.general}`}
                  className="inline-flex min-h-11 items-center text-inverse-muted hover:text-white hover:underline"
                >
                  {contact.emails.general}
                </a>
                {contact.emails.accounts !== contact.emails.general && <span className="text-sm text-inverse-muted/80">General</span>}
              </li>
              {contact.emails.accounts !== contact.emails.general && (
              <li className="flex flex-wrap items-baseline gap-x-2">
                <a
                  href={`mailto:${contact.emails.accounts}`}
                  className="inline-flex min-h-11 items-center text-inverse-muted hover:text-white hover:underline"
                >
                  {contact.emails.accounts}
                </a>
                <span className="text-sm text-inverse-muted/80">Membership and fees</span>
              </li>
              )}
              {contact.phones.map((p) => (
                <li key={p} className="flex min-h-11 items-center text-inverse-muted">
                  {p.startsWith("[") ? (
                    <Text value={p} />
                  ) : (
                    <a
                      href={telHref(p)}
                      className="inline-flex min-h-11 items-center hover:text-white hover:underline"
                    >
                      {p}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {footerNav.map((col) => (
            <div key={col.heading}>
              <h2 className="mb-3 text-base font-semibold text-inverse-foreground">{col.heading}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="inline-flex min-h-11 min-w-11 items-center text-[15px] text-inverse-muted transition-colors hover:text-white hover:underline"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mb-10 border-t border-white/20 pt-8 text-sm text-inverse-muted">
          <p>
            Looking for the NEC? {necCatering.shortName} is a separate body.{" "}
            <a
              href={necCatering.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white"
            >
              Visit neccatering.co.zw<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
          <p>
            Pension questions? The {cipf.name} is a separate body.{" "}
            <a
              href={cipf.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white"
            >
              Visit cipf.co.zw<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>

        <div className="flex flex-col items-start justify-between gap-6 border-t border-white/20 pt-8 md:flex-row md:items-center">
          <div className="flex items-center gap-2">
            <FacebookLink withLabel className="-ml-2 text-inverse-muted" />
          </div>
          <div className="flex flex-wrap items-center gap-x-6 text-sm text-inverse-muted">
            {legalNav.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="inline-flex min-h-11 items-center hover:text-white hover:underline"
              >
                {l.label}
              </Link>
            ))}
            <CookieSettingsButton className="inline-flex min-h-11 items-center hover:text-white" />
            <span>
              © {year} {site.name}
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
