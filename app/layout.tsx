import type { Metadata, Viewport } from "next"
import { Figtree } from "next/font/google"
import "./globals.css"
import { site } from "@/content/site"
import { CONSENT_BOOT_SCRIPT } from "@/lib/consent-boot"
import { ChristmasSnow } from "@/components/site/christmas-snow"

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
      {/* The public site's frame is in app/(site)/layout.tsx; the dashboard's in app/admin/layout.tsx. */}
      <body className="font-sans antialiased">
        {children}
        {/* Easter egg: a few seconds of snow on 24 and 25 December. */}
        <ChristmasSnow />
      </body>
    </html>
  )
}
