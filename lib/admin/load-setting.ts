import "server-only"
import { staffClient } from "@/lib/supabase/server"
import { siteSettings, type SiteSettingName } from "./site-settings"

/** The saved value of a site-wide record for the dashboard, or its starting text. */
export async function loadSetting<N extends SiteSettingName>(name: N): Promise<(typeof siteSettings)[N]["fallback"]> {
  const { key, schema, fallback } = siteSettings[name]
  const supabase = await staffClient()
  const { data } = await supabase.from("settings").select("value").eq("key", key).maybeSingle()
  if (!data) return fallback
  const parsed = schema.safeParse(data.value)
  return (parsed.success ? parsed.data : fallback) as (typeof siteSettings)[N]["fallback"]
}
