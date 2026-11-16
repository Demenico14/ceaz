"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { createUpload } from "@/app/admin/actions"
import type { Field } from "@/lib/admin/collections"
import { Markdown } from "@/components/site/markdown"
import { cn } from "@/lib/utils"
import { confirmAction } from "./safety"
import {
  CircleNotch,
  FilePdf,
  LinkSimple,
  ListBullets,
  ListNumbers,
  TextB,
  TextHThree,
  TextHTwo,
  TextItalic,
  Trash,
  UploadSimple,
} from "./icons"

/**
 * Property controls for the document editor. Each one looks like plain text
 * in the properties block until hovered or focused, the way a document's
 * properties do; every control is still a real, labelled form field.
 */

export const propertyInput =
  "block min-h-9 w-full rounded-md bg-transparent px-2 py-1.5 text-[15px] text-ws-ink transition-colors placeholder:text-ws-muted hover:bg-ws-hover focus:bg-ws-page focus:shadow-[inset_0_0_0_1px_var(--color-ws-line),0_0_0_3px_rgb(95_4_3/0.12)] aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--color-ws-danger)]"

/** Grows with its content, like a paragraph. */
export function AutoGrow({
  className,
  value,
  textareaRef,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  value: string
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>
}) {
  const own = useRef<HTMLTextAreaElement>(null)
  const ref = textareaRef ?? own
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = "0px"
    el.style.height = `${el.scrollHeight}px`
  }, [value, ref])
  return <textarea ref={ref} rows={1} value={value} className={cn("overflow-hidden", className)} {...props} />
}

type Value = string | boolean | string[]

export function PropertyControl({
  field,
  value,
  onChange,
  id,
  invalid,
  describedBy,
}: {
  field: Field
  value: Value
  onChange: (v: Value) => void
  id: string
  invalid: boolean
  describedBy?: string
}) {
  const common = { id, "aria-invalid": invalid || undefined, "aria-describedby": describedBy, required: field.required }
  switch (field.kind) {
    case "textarea":
      return (
        <AutoGrow
          {...common}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder ?? "Empty"}
          className={cn(propertyInput, "resize-none leading-relaxed")}
        />
      )
    case "list":
      return (
        <AutoGrow
          {...common}
          value={Array.isArray(value) ? value.join("\n") : String(value ?? "")}
          onChange={(e) => onChange(e.target.value.split("\n"))}
          placeholder="One point per line"
          className={cn(propertyInput, "resize-none leading-relaxed")}
        />
      )
    case "select":
      return (
        <select
          {...common}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          className={cn(propertyInput, "cursor-pointer appearance-none pr-8", !value && "text-ws-muted")}
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%23686660'%3E%3Cpath d='M4.4 6.2 8 9.8l3.6-3.6.8.8L8 11.4 3.6 7z'/%3E%3C/svg%3E\")",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 8px center",
            backgroundSize: "16px",
          }}
        >
          <option value="">Choose…</option>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )
    case "boolean": {
      const on = value === true || value === "true"
      return <Switch id={id} checked={on} onChange={onChange} describedBy={describedBy} />
    }
    case "file":
      return <FileControl {...common} field={field} value={String(value ?? "")} onChange={onChange} />
    default:
      return (
        <input
          {...common}
          type={field.kind === "url" ? "url" : field.kind === "date" ? "date" : field.kind === "number" ? "number" : "text"}
          inputMode={field.kind === "number" ? "numeric" : undefined}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder ?? "Empty"}
          className={propertyInput}
        />
      )
  }
}

/** On/off switch for yes-or-no settings. The words beside it say what "on" means here. */
export function Switch({
  checked,
  onChange,
  id,
  labelledBy,
  describedBy,
  onLabel = "Yes",
  offLabel = "No",
}: {
  checked: boolean
  onChange: (next: boolean) => void
  id?: string
  labelledBy?: string
  describedBy?: string
  onLabel?: string
  offLabel?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      id={id}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClick={() => onChange(!checked)}
      className="flex min-h-9 items-center gap-2.5 rounded-md px-2 text-[15px] hover:bg-ws-hover pointer-coarse:min-h-11"
    >
      <span aria-hidden className={cn("relative block h-5 w-9 shrink-0 rounded-full transition-colors", checked ? "bg-primary" : "bg-ws-switch-off")}>
        <span
          className={cn(
            "absolute left-0 top-0.5 h-4 w-4 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-transform",
            checked ? "translate-x-[18px]" : "translate-x-0.5",
          )}
        />
      </span>
      {checked ? onLabel : offLabel}
    </button>
  )
}

/** Uploads straight to Supabase Storage through a one-time address from the server. */
function FileControl({
  field,
  value,
  onChange,
  id,
  ...aria
}: {
  field: Field
  value: string
  onChange: (v: Value) => void
  id: string
  "aria-describedby"?: string
}) {
  const [state, setState] = useState<{ busy: boolean; error?: string }>({ busy: false })
  const input = useRef<HTMLInputElement>(null)
  const name = value ? decodeURIComponent(value.split("/").pop() ?? value) : ""

  async function upload(file: File) {
    setState({ busy: true })
    const ticket = await createUpload({ bucket: field.bucket ?? "documents", name: file.name, type: file.type, size: file.size })
    if (!ticket.ok || !ticket.uploadUrl || !ticket.publicUrl) {
      setState({ busy: false, error: ticket.ok ? "Upload could not start." : ticket.error })
      return
    }
    const res = await fetch(ticket.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file })
    if (!res.ok) {
      setState({ busy: false, error: "The upload failed. Check your connection and try again." })
      return
    }
    onChange(ticket.publicUrl)
    setState({ busy: false })
  }

  return (
    <div className="flex min-h-9 flex-wrap items-center gap-2 px-2">
      {value ? (
        <>
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-w-0 items-center gap-1.5 text-[15px] text-primary underline underline-offset-4"
          >
            {field.bucket === "images" ? (
              // eslint-disable-next-line @next/next/no-img-element -- small preview of the uploaded photo
              <img src={value} alt="" className="h-10 w-14 shrink-0 rounded object-cover" />
            ) : (
              <FilePdf className="h-4 w-4 shrink-0" aria-hidden />
            )}
            <span className="truncate">{name}</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <button
            type="button"
            onClick={async () => {
              const what = field.bucket === "images" ? "photo" : "PDF"
              const ok = await confirmAction({
                title: `Remove this ${what}?`,
                body: `When you save, the ${what} is also deleted from storage for good (unless another page still uses it). Archiving or unpublishing never deletes files.`,
                action: `Remove ${what}`,
              })
              if (ok) onChange("")
            }}
            className="inline-flex h-8 pointer-coarse:h-11 items-center gap-1 rounded-md px-2 text-sm text-ws-muted hover:bg-ws-hover hover:text-ws-ink"
          >
            <Trash className="h-4 w-4" aria-hidden /> Remove
          </button>
        </>
      ) : null}
      <input
        ref={input}
        id={id}
        type="file"
        accept={field.accept}
        className="sr-only"
        aria-describedby={aria["aria-describedby"]}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void upload(file)
          e.target.value = ""
        }}
      />
      <label
        htmlFor={id}
        className="inline-flex h-8 pointer-coarse:h-11 cursor-pointer items-center gap-1.5 rounded-md border border-ws-line px-2.5 text-sm font-medium hover:bg-ws-hover has-[:focus-visible]:outline-2"
      >
        {state.busy ? <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> : <UploadSimple className="h-4 w-4" aria-hidden />}
        {state.busy ? "Uploading…" : value ? "Replace" : field.bucket === "images" ? "Upload photo" : "Upload PDF"}
      </label>
      {state.error && (
        <p role="alert" className="w-full text-sm text-ws-danger">
          {state.error}
        </p>
      )}
    </div>
  )
}

/* ------------------------------------------------------------ body editor */

type Tool = { label: string; Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>; run: (t: HTMLTextAreaElement) => [string, number, number] }

function wrap(t: HTMLTextAreaElement, before: string, after = before, fallback = "text"): [string, number, number] {
  const { selectionStart: a, selectionEnd: b, value } = t
  const inner = value.slice(a, b) || fallback
  const next = value.slice(0, a) + before + inner + after + value.slice(b)
  return [next, a + before.length, a + before.length + inner.length]
}

function linePrefix(t: HTMLTextAreaElement, prefix: (i: number) => string): [string, number, number] {
  const { selectionStart: a, selectionEnd: b, value } = t
  const start = value.lastIndexOf("\n", a - 1) + 1
  const endIdx = value.indexOf("\n", b)
  const end = endIdx === -1 ? value.length : endIdx
  const lines = value.slice(start, end).split("\n").map((l, i) => prefix(i) + l.replace(/^(#{1,6}\s|[-*]\s|\d+\.\s)/, ""))
  const block = lines.join("\n")
  return [value.slice(0, start) + block + value.slice(end), start, start + block.length]
}

const tools: Tool[] = [
  { label: "Bold", Icon: TextB, run: (t) => wrap(t, "**") },
  { label: "Italic", Icon: TextItalic, run: (t) => wrap(t, "*") },
  {
    label: "Link",
    Icon: LinkSimple,
    run: (t) => {
      const { selectionStart: a, selectionEnd: b, value } = t
      const text = value.slice(a, b) || "link text"
      const insert = `[${text}](https://)`
      return [value.slice(0, a) + insert + value.slice(b), a + text.length + 3, a + insert.length - 1]
    },
  },
  { label: "Heading", Icon: TextHTwo, run: (t) => linePrefix(t, () => "## ") },
  { label: "Subheading", Icon: TextHThree, run: (t) => linePrefix(t, () => "### ") },
  { label: "Bulleted list", Icon: ListBullets, run: (t) => linePrefix(t, () => "- ") },
  { label: "Numbered list", Icon: ListNumbers, run: (t) => linePrefix(t, (i) => `${i + 1}. `) },
]

/**
 * The document body. Writing happens in plain text with light formatting
 * marks (shown by the toolbar), and Preview shows it exactly as the website
 * will. Ctrl/⌘+B and Ctrl/⌘+I work as in any editor.
 */
export function BodyEditor({
  value,
  onChange,
  placeholder,
  invalid,
  error,
  label = "Body",
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  invalid?: boolean
  error?: string
  label?: string
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [preview, setPreview] = useState(false)
  const id = useId()
  const pending = useRef<[number, number] | null>(null)

  useEffect(() => {
    if (pending.current && ref.current) {
      ref.current.setSelectionRange(...pending.current)
      pending.current = null
    }
  })

  function apply(tool: Tool) {
    const t = ref.current
    if (!t) return
    const [next, a, b] = tool.run(t)
    pending.current = [a, b]
    onChange(next)
    t.focus()
  }

  return (
    <section aria-labelledby={`${id}-label`}>
      <div className="sticky top-12 z-10 -mx-2 mb-2 flex items-center gap-0.5 bg-ws-page/95 px-1 py-1 backdrop-blur-[2px] lg:top-[57px]">
        <h2 id={`${id}-label`} className="sr-only">
          {label}
        </h2>
        <div role="toolbar" aria-label="Formatting" aria-controls={id} className="flex gap-0.5">
          {tools.map((tool) => (
            <button
              key={tool.label}
              type="button"
              disabled={preview}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => apply(tool)}
              title={tool.label}
              className="inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-ink disabled:opacity-40"
            >
              <tool.Icon className="h-[18px] w-[18px]" aria-hidden />
              <span className="sr-only">{tool.label}</span>
            </button>
          ))}
        </div>
        <div className="ml-auto flex rounded-md bg-ws-side p-0.5 text-sm" role="group" aria-label="View">
          {(["Write", "Preview"] as const).map((mode) => {
            const active = (mode === "Preview") === preview
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => setPreview(mode === "Preview")}
                className={cn(
                  "h-7 pointer-coarse:h-10 rounded px-2.5 font-medium",
                  active ? "bg-ws-page shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-ws-muted hover:text-ws-ink",
                )}
              >
                {mode}
              </button>
            )
          })}
        </div>
      </div>
      {preview ? (
        <div className="min-h-40 py-1">
          {value.trim() ? <Markdown>{value}</Markdown> : <p className="text-ws-muted">Nothing to preview yet.</p>}
        </div>
      ) : (
        <AutoGrow
          textareaRef={ref}
          id={id}
          aria-label={label}
          aria-invalid={invalid || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (!(e.metaKey || e.ctrlKey)) return
            const key = e.key.toLowerCase()
            if (key === "b" || key === "i") {
              e.preventDefault()
              apply(tools[key === "b" ? 0 : 1])
            }
          }}
          placeholder={placeholder}
          className="ws-doc-input min-h-56 font-sans text-[16px] leading-[1.7]"
        />
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-ws-danger">
          {error}
        </p>
      )}
    </section>
  )
}
