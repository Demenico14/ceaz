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
}: {
  href: string
  exact?: boolean
  children: React.ReactNode
  onNavigate?: () => void
}) {
  const path = usePathname()
  const current = exact ? path === href : path === href || path.startsWith(`${href}/`)
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={current ? "page" : undefined}
      className={cn(
        "flex min-h-9 items-center gap-2.5 rounded-md px-2.5 text-[15px] transition-colors",
        current ? "bg-ws-select font-semibold text-ws-ink" : "text-ws-ink/85 hover:bg-ws-hover",
      )}
    >
      {children}
    </Link>
  )
}
