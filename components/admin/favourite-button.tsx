"use client"

import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { currentPageTitle, toggleFavourite, useFavourites } from "./workspace-store"
import { Star } from "./icons"

/** ☆ at the top of a page: adds it to Favourites in the sidebar, as in Notion. */
export function FavouriteButton({ className }: { className?: string }) {
  const path = usePathname()
  const favourites = useFavourites()
  const on = favourites.some((f) => f.href === path)
  if (path.endsWith("/new")) return null
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => toggleFavourite({ href: path, title: currentPageTitle() })}
      title={on ? "Remove from Favourites" : "Add to Favourites in the sidebar"}
      className={cn(
        "inline-flex h-9 w-9 pointer-coarse:h-11 pointer-coarse:w-11 shrink-0 items-center justify-center rounded-md hover:bg-ws-hover",
        on ? "text-primary" : "text-ws-muted hover:text-ws-ink",
        className,
      )}
    >
      <Star weight={on ? "fill" : "regular"} className="h-[18px] w-[18px]" aria-hidden />
      <span className="sr-only">{on ? "Remove this page from Favourites" : "Add this page to Favourites"}</span>
    </button>
  )
}
