import "server-only"
import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"
import { sessionCookieOptions, supabasePublishableKey, supabaseUrl } from "./env"

/**
 * Supabase client for the dashboard, acting as the signed-in staff member
 * (session in cookies). Row Level Security applies to everything it does.
 */
export async function staffClient() {
  const store = await cookies()
  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookieOptions: sessionCookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options)
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  })
}
