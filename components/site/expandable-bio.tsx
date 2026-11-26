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
          "space-y-3 text-[15px] leading-relaxed text-muted-foreground",
          // One clamp across all paragraphs: the box is cut at a fixed height and fades out.
          !open && "max-h-[calc(1.625em*5)] overflow-hidden sm:max-h-[calc(1.625em*6)]",
          !open && clipped && "[mask-image:linear-gradient(to_bottom,black_65%,transparent)]",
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
          onClick={() => setOpen((o) => !o)}
          className="mt-2 text-sm font-medium text-primary underline underline-offset-4 hover:no-underline"
        >
          {open ? "Show less" : "Read more"}
          <span className="sr-only"> about {name}</span>
        </button>
      )}
    </div>
  )
}
