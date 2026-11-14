import { headers } from "next/headers"

/**
 * Simple in-memory rate limit: at most `limit` submissions per `windowMs`
 * per key (IP address + form name). Good enough to stop casual abuse on a
 * single server. It resets when the server restarts and is not shared
 * between instances; replace with a database or Redis counter at scale.
 */
const hits = new Map<string, number[]>()

export function rateLimit(key: string, limit = 5, windowMs = 10 * 60 * 1000): { ok: boolean } {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= limit) {
    hits.set(key, recent)
    return { ok: false }
  }
  recent.push(now)
  hits.set(key, recent)
  // Keep the map from growing forever.
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times.every((t) => now - t >= windowMs)) hits.delete(k)
  }
  return { ok: true }
}

export async function clientIp(): Promise<string> {
  const h = await headers()
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown"
}
