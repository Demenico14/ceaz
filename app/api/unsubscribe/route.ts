import { NextResponse, type NextRequest } from "next/server"

/**
 * One-click unsubscribe for mail apps (RFC 8058): Gmail and Outlook show their
 * own "Unsubscribe" button for news emails and POST here. People clicking the
 * link in the email go to the /unsubscribe page instead, which asks first, so
 * link scanners that open every link can't unsubscribe anyone by accident.
 */
export async function POST(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("t") ?? ""
  const { unsubscribe } = await import("@/lib/news-mailer")
  const ok = await unsubscribe(token).catch(() => false)
  return new NextResponse(ok ? "Unsubscribed." : "Unknown link.", { status: ok ? 200 : 404, headers: { "Content-Type": "text/plain" } })
}
