import { NextResponse } from "next/server"
import { supabaseConfigured, supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env"

export const dynamic = "force-dynamic"

/**
 * For an uptime monitor (e.g. UptimeRobot, free): checks the website is up AND
 * can reach the database, so a paused or broken Supabase shows up as "down",
 * not only a dead server. 200 when all is well, 503 when not. Says nothing
 * private.
 */
export async function GET() {
  const started = Date.now()
  let database: "ok" | "down" | "not connected" = "not connected"
  if (supabaseConfigured()) {
    try {
      const res = await fetch(`${supabaseUrl}/rest/v1/news?select=id&limit=1`, {
        headers: { apikey: supabasePublishableKey, Authorization: `Bearer ${supabasePublishableKey}` },
        cache: "no-store",
        signal: AbortSignal.timeout(5_000),
      })
      database = res.ok ? "ok" : "down"
    } catch {
      database = "down"
    }
  }
  const ok = database !== "down"
  return NextResponse.json(
    { ok, database, ms: Date.now() - started },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  )
}
