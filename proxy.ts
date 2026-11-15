import { NextResponse, type NextRequest } from "next/server"
import { createServerClient } from "@supabase/ssr"

/**
 * Content dashboard gate. Runs only for /admin: refreshes the staff member's
 * Supabase session cookie, and sends anyone not signed in to the sign-in page.
 * Role checks (editor or admin) happen again on the server for every action.
 */
const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/auth"]

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return NextResponse.next() // the dashboard explains how to connect Supabase

  let response = NextResponse.next({ request })
  const supabase = createServerClient(url, key, {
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

export const config = { matcher: ["/admin", "/admin/:path*"] }
