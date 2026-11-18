"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

/** A sidebar entry. Marks itself current for its own page and everything under it. */
export function NavLink({
  href,
  exact = false,
  children,
  onNavigate,
  also = [],
}: {
  href: string
  exact?: boolean
  /** Other sections that count as this entry (e.g. People counts as Settings). */
  also?: string[]
  children: React.ReactNode
  onNavigate?: () => void
}) {
  const path = usePathname()
  const under = (h: string) => path === h || path.startsWith(`${h}/`)
  const current = exact ? path === href : under(href) || also.some(under)
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={current ? "page" : undefined}
      className={cn(
        "flex min-h-9 pointer-coarse:min-h-11 items-center gap-2.5 rounded-md px-2.5 text-[15px] transition-colors",
        current ? "bg-ws-select font-semibold text-ws-ink" : "text-ws-ink/85 hover:bg-ws-hover active:bg-ws-press",
      )}
    >
      {children}
    </Link>
  )
}
