import { NextResponse, type NextRequest } from "next/server"
import type { EmailOtpType } from "@supabase/supabase-js"
import { staffClient } from "@/lib/supabase/server"

/**
 * Where invitation and password-reset emails land. With the recommended email
 * templates (docs/content-dashboard.md) the link carries a token_hash, checked
 * here. Links using Supabase's default templates carry the session in the
 * #fragment instead, which only the browser can read: those continue to
 * /admin/auth/welcome.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const tokenHash = searchParams.get("token_hash")
  const type = searchParams.get("type") as EmailOtpType | null
  const nextParam = searchParams.get("next") ?? ""
  const next = nextParam.startsWith("/admin") && !nextParam.startsWith("//") ? nextParam : "/admin/set-password"

  if (tokenHash && type) {
    const supabase = await staffClient()
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
    if (!error) return NextResponse.redirect(new URL(next, origin))
    return NextResponse.redirect(new URL("/admin/login?expired=1", origin))
  }
  return NextResponse.redirect(new URL(`/admin/auth/welcome?next=${encodeURIComponent(next)}`, origin))
}
