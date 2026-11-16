"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { setOnboarded } from "@/app/admin/actions"
import { buttonClass } from "./ui"
import { CircleNotch, HandWaving } from "./icons"

/** Brings back the first-time tour. */
export function TourAgainButton() {
  const router = useRouter()
  const [pending, start] = useTransition()
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await setOnboarded(false)
          router.refresh()
        })
      }
      className={buttonClass("outline")}
    >
      {pending ? <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> : <HandWaving className="h-4 w-4" aria-hidden />}
      Take the tour again
    </button>
  )
}
