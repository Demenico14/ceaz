"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/**
 * A bio trimmed to a few lines so profile cards line up, with "Read more"
 * to show the rest. The button only appears when the text is actually cut off.
 */
export function ExpandableBio({ paragraphs, name }: { paragraphs: string[]; name: string }) {
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [clipped, setClipped] = useState(false)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const check = () => setClipped(el.scrollHeight - el.clientHeight > 2)
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div>
      <div
        ref={box}
        id={id}
        className={cn(
          "space-y-3 text-base leading-relaxed text-foreground/80",
          // One clamp across all paragraphs: the box is cut at a fixed height and fades out,
          // but only partly, so the last visible line stays readable.
          !open && "max-h-[calc(1.625em*5)] overflow-hidden sm:max-h-[calc(1.625em*6)]",
          !open && clipped && "[mask-image:linear-gradient(to_bottom,black_70%,rgb(0_0_0/0.35))]",
        )}
      >
        {paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      {(clipped || open) && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            const closing = open
            setOpen(!open)
            // Collapsing a long bio can leave the reader below the card: bring its top back into view.
            if (closing) {
              const card = box.current?.closest("article")
              if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: "start", behavior: "smooth" })
            }
          }}
          className="mt-1 inline-flex min-h-11 items-center text-[15px] font-medium text-primary underline underline-offset-4 hover:no-underline"
        >
          {open ? "Show less" : "Read more"}
          <span className="sr-only"> about {name}</span>
        </button>
      )}
    </div>
  )
}
