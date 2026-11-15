import { SiteChrome } from "@/components/site/site-chrome"

/** Every public page shares the site's header, footer and cookie banner. */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteChrome>{children}</SiteChrome>
}
