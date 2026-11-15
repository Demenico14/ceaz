import "server-only"
import { createClient } from "@supabase/supabase-js"
import { CONTENT_TAG, supabasePublishableKey, supabaseUrl } from "./env"

/**
 * Read-only client for the public site. Uses the publishable key, so Row
 * Level Security only lets it see published content. Responses are cached
 * with the "content" tag: pages stay static until the dashboard saves a
 * change and expires the tag.
 */
export function publicClient() {
  return createClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "force-cache", next: { tags: [CONTENT_TAG] } }),
    },
  })
}
