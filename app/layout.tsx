import type { Metadata, Viewport } from "next"
import { Figtree } from "next/font/google"
import "./globals.css"
import { site } from "@/content/site"
import { SiteHeader } from "@/components/site/site-header"
import { ReadingProgressBar } from "@/components/site/reading-progress"
import { SiteFooter } from "@/components/site/site-footer"
import { CookieBanner } from "@/components/site/cookie-banner"
import { CONSENT_BOOT_SCRIPT } from "@/lib/consent-boot"
import { Analytics } from "@/components/site/analytics"
import { OrganizationJsonLd } from "@/components/site/json-ld"
import { NavigationLoader } from "@/components/site/navigation-loader"

// One typeface for everything (UI Design Principles: "stick with one if possible").
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} (${site.shortName})`,
    // Short brand suffix keeps page titles under ~60 characters in search results.
    template: `%s | ${site.shortName}`,
  },
  description: site.description,
  applicationName: site.name,
  publisher: site.name,
  category: "Employers' association",
  formatDetection: { telephone: false, email: false, address: false },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  verification: {
    // Set in .env to verify ownership in Google Search Console / Bing Webmaster Tools.
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_ZW",
    url: "/",
    title: `${site.name} (${site.shortName})`,
    description: site.description,
    images: [{ url: site.ogImage, width: 1200, height: 630, alt: site.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} (${site.shortName})`,
    description: site.description,
    images: [site.ogImage],
  },
}

export const viewport: Viewport = {
  themeColor: "#5f0403",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the boot script sets data-consent on <html> before React loads.
    <html lang="en-GB" className={figtree.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: CONSENT_BOOT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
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
      </body>
    </html>
  )
}
