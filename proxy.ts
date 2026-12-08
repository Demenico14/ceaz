import { NextResponse, type NextRequest } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { isAiBot } from "@/lib/ai-bots"

/**
 * 1. Turns away known AI scrapers on every page (lib/ai-bots.ts).
 * 2. Content dashboard gate, for /admin only: refreshes the staff member's
 * Supabase session cookie, and sends anyone not signed in to the sign-in page.
 * Role checks (editor or admin) happen again on the server for every action.
 */
const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/auth"]

/**
 * Search engines should only ever see the real domain. Once NEXT_PUBLIC_SITE_URL
 * is set to it (e.g. https://ceaz.co.zw), production visits to a *.vercel.app
 * address are sent there with a permanent redirect, so Google never indexes the
 * site twice. Preview deployments, the dashboard and the API are left alone.
 */
function realDomainRedirect(request: NextRequest): NextResponse | null {
  if (process.env.VERCEL_ENV !== "production") return null
  const { pathname, search } = request.nextUrl
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/")) return null
  let target: URL
  try {
    target = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "")
  } catch {
    return null
  }
  const host = request.headers.get("host")?.toLowerCase() ?? ""
  if (!host.endsWith(".vercel.app") || target.hostname.endsWith(".vercel.app")) return null
  return NextResponse.redirect(new URL(`${pathname}${search}`, target.origin), 308)
}

export async function proxy(request: NextRequest) {
  const redirect = realDomainRedirect(request)
  if (redirect) return redirect

  // AI scrapers are refused everywhere, robots.txt aside (so they can read that they're not welcome).
  if (request.nextUrl.pathname !== "/robots.txt" && isAiBot(request.headers.get("user-agent"))) {
    return new NextResponse("Automated collection of this site's content for AI is not permitted.", {
      status: 403,
      headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noai, noimageai" },
    })
  }
  if (!request.nextUrl.pathname.startsWith("/admin")) return NextResponse.next()

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return NextResponse.next() // the dashboard explains how to connect Supabase

  let response = NextResponse.next({ request })
  const supabase = createServerClient(url, key, {
    // Same HttpOnly settings as lib/supabase/env.ts: scripts on the page can never read the session.
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value)
        response = NextResponse.next({ request })
        for (const { name, value, options } of list) response.cookies.set(name, value, options)
      },
    },
  })

  // Validates the session with Supabase (not just the cookie) and refreshes it.
  const { data } = await supabase.auth.getClaims()
  const path = request.nextUrl.pathname
  const isPublic = PUBLIC_ADMIN_PATHS.some((p) => path === p || path.startsWith(`${p}/`))

  if (!data?.claims && !isPublic) {
    const login = request.nextUrl.clone()
    login.pathname = "/admin/login"
    login.search = path === "/admin" ? "" : `?next=${encodeURIComponent(path)}`
    return NextResponse.redirect(login)
  }
  return response
}

// Every page (for the AI-bot check); not build files, images or icons.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|images/|brand/|partners/|documents/).*)"],
}
