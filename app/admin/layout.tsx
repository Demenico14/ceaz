import type { Metadata } from "next"

/** The content dashboard. Never indexed; its own frame, without the public site's header and footer. */
export const metadata: Metadata = {
  title: { default: "CEAZ dashboard", template: "%s · CEAZ dashboard" },
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="ws min-h-dvh bg-ws-page text-ws-ink">{children}</div>
}
