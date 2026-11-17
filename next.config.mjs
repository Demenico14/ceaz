/**
 * Deployment modes (see README.md → Deploy):
 *   default                → Node server (`next start`), Vercel, or cPanel "Setup Node.js App".
 *   NEXT_OUTPUT=standalone → self-contained Node bundle in .next/standalone.
 *   NEXT_OUTPUT=export     → static HTML in /out for plain shared hosting.
 *                            Server actions cannot run there, so the form
 *                            actions are swapped for stubs and the forms POST
 *                            to NEXT_PUBLIC_FORMS_ENDPOINT instead. Security
 *                            headers must then be set by the web server:
 *                            see deploy/apache-security.htaccess.
 */
const output = process.env.NEXT_OUTPUT
const isExport = output === "export"
const isProd = process.env.NODE_ENV === "production"

const exportAliases = isExport
  ? {
      "@/app/actions/membership": "./lib/static-actions.ts",
      "@/app/actions/contact": "./lib/static-actions.ts",
    }
  : {}

/** Origin of an optional URL from the environment, e.g. analytics or the forms endpoint. */
function originOf(value) {
  try {
    return value ? new URL(value).origin : ""
  } catch {
    return ""
  }
}

const analyticsOrigin = originOf(process.env.NEXT_PUBLIC_ANALYTICS_SRC)
const formsOrigin = originOf(process.env.NEXT_PUBLIC_FORMS_ENDPOINT)
// Supabase: PDFs and photos uploaded from the dashboard, and direct uploads from it.
const supabaseOrigin = originOf(process.env.NEXT_PUBLIC_SUPABASE_URL)

/**
 * Content Security Policy. Only this site's own files run, plus the few
 * third parties the site actually uses: the Facebook Page plugin (only after
 * cookie consent), a Google Maps embed (once a map URL is set), and optional
 * analytics and forms endpoints from .env.
 * 'unsafe-inline' for scripts is needed because Next.js inlines its page data
 * and the cookie-consent boot script; nonces would force every page to be
 * rendered per request instead of served as static HTML.
 */
const csp = [
  "default-src 'self'",
  // challenges.cloudflare.com: the Turnstile spam check on the forms (lib/turnstile.ts).
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com ${analyticsOrigin}`.trim(),
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseOrigin}`.trim(),
  "font-src 'self'",
  `connect-src 'self' ${analyticsOrigin} ${formsOrigin} ${supabaseOrigin}`.replace(/\s+/g, " ").trim(),
  // youtube-nocookie.com: YouTube videos inside news stories (lib/media-embed.ts); facebook.com also plays Facebook videos.
  "frame-src https://www.facebook.com https://www.youtube-nocookie.com https://www.google.com https://maps.google.com https://challenges.cloudflare.com",
  // Video clips uploaded in the dashboard are served from Supabase Storage.
  `media-src 'self' ${supabaseOrigin}`.trim(),
  `form-action 'self' ${formsOrigin}`.trim(),
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ")

const securityHeaders = [
  // Content Security Policy only in production: the dev server needs eval for hot reload.
  ...(isProd ? [{ key: "Content-Security-Policy", value: csp }] : []),
  // Browsers only honour HSTS over HTTPS; harmless on localhost.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  // Opt out of AI training where crawlers honour it (search indexing is unaffected). See lib/ai-bots.ts.
  { key: "X-Robots-Tag", value: "noai, noimageai" },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The Compliance hub was removed on 16 November 2026: send old links to the Labour Desk.
  ...(isExport
    ? {}
    : {
        async redirects() {
          return [{ source: "/labour-desk/compliance", destination: "/labour-desk", permanent: true }]
        },
      }),
  ...(output === "export" || output === "standalone" ? { output } : {}),
  ...(isExport ? { trailingSlash: true } : {}),
  images: {
    // The image optimiser needs a Node server; a static export serves files as-is.
    unoptimized: isExport,
    // Photos uploaded in the dashboard are stored in Supabase Storage.
    remotePatterns: supabaseOrigin
      ? [{ protocol: "https", hostname: new URL(supabaseOrigin).hostname, pathname: "/storage/v1/object/public/**" }]
      : [],
    // AVIF where the browser supports it (roughly a third smaller than WebP), WebP otherwise.
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
  turbopack: { resolveAlias: exportAliases },
  experimental: {
    serverActions: {
      // Form submissions are small; reject anything bigger before it is parsed.
      bodySizeLimit: "64kb",
    },
  },
  // Headers are ignored in a static export (the web server sets them instead).
  ...(isExport
    ? {}
    : {
        async headers() {
          return [
            { source: "/:path*", headers: securityHeaders },
            // Files in public/ have fixed names, so cache for a day and refresh quietly after that.
            ...["/images/:path*", "/brand/:path*", "/partners/:path*", "/og-default.jpg"].map((source) => ({
              source,
              headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
            })),
            // The content dashboard is private: never indexed, never cached by browsers.
            {
              source: "/admin/:path*",
              headers: [
                { key: "X-Robots-Tag", value: "noindex, nofollow" },
                { key: "Cache-Control", value: "private, no-store" },
              ],
            },
            {
              source: "/.well-known/security.txt",
              headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }],
            },
          ]
        },
      }),
}

export default nextConfig
