import type { Metadata } from "next"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { listMedia } from "@/lib/admin/media"
import { MediaLibrary } from "@/components/admin/media-library"

export const metadata: Metadata = { title: "Media" }

/** Every PDF and photo uploaded through the dashboard, and where each is used. */
export default async function MediaPage() {
  const staff = await requireStaff()
  const files = await listMedia(await staffClient())
  return <MediaLibrary files={files} isAdmin={staff.role === "admin"} />
}
