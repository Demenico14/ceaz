"use client"

import { useRef, useState, useTransition } from "react"
import { renameLeadershipSection } from "@/app/admin/actions"
import { cn } from "@/lib/utils"

/**
 * A section heading you click and type into, like a page title in Notion.
 * Saves on Enter or when you click away; Escape puts the old wording back.
 */
export function InlineHeading({ id, sectionKey, initial }: { id: string; sectionKey: string; initial: string }) {
  const [value, setValue] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = useTransition()
  const input = useRef<HTMLInputElement>(null)

  function save() {
    const text = value.trim()
    if (text === saved) return setValue(saved)
    if (!text) {
      setValue(saved)
      setNote({ ok: false, text: "A heading can't be empty, so the old one was kept." })
      return
    }
    start(async () => {
      const r = await renameLeadershipSection(sectionKey, text)
      if (r.ok) {
        setSaved(text)
        setValue(text)
        setNote({ ok: true, text: "Saved. The website shows the new heading." })
      } else setNote({ ok: false, text: r.error })
    })
  }

  return (
    <div className="min-w-0 flex-1">
      <h2 id={id} className="sr-only">
        {saved}
      </h2>
      <input
        ref={input}
        value={value}
        maxLength={60}
        aria-label={`Heading for the ${saved} section`}
        aria-describedby={`${id}-hint`}
        onChange={(e) => {
          setValue(e.target.value)
          setNote(null)
        }}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault()
            input.current?.blur()
          } else if (e.key === "Escape") {
            setValue(saved)
            setNote(null)
            requestAnimationFrame(() => input.current?.blur())
          }
        }}
        className={cn(
          "-ml-1.5 block w-full max-w-md rounded-md bg-transparent px-1.5 py-0.5 text-lg font-semibold text-ws-ink transition-colors",
          "hover:bg-ws-hover focus:bg-ws-page focus:shadow-[inset_0_0_0_1px_var(--color-ws-line),0_0_0_3px_rgb(95_4_3/0.12)] focus:outline-none",
          pending && "opacity-70",
        )}
      />
      <p id={`${id}-hint`} aria-live="polite" className={cn("mt-0.5 text-xs", note ? (note.ok ? "text-ws-live-ink" : "text-ws-danger") : "sr-only")}>
        {note ? note.text : "Click to rename. Press Enter to save, Escape to undo."}
      </p>
    </div>
  )
}
