import Link from "next/link"
import { CaretRight } from "./icons"

/** "Settings ›" above a page that lives inside Settings, so the way back is obvious. */
export function SettingsCrumb() {
  return (
    <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-sm text-ws-muted">
      <Link href="/admin/settings" className="rounded px-1 hover:bg-ws-hover hover:text-ws-ink">
        Settings
      </Link>
      <CaretRight className="h-3.5 w-3.5" aria-hidden />
    </nav>
  )
}
