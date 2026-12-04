"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { uploadFile } from "./media-panel"
import type { Field } from "@/lib/admin/collections"
import { cn } from "@/lib/utils"
import { confirmAction } from "./safety"
import { CircleNotch, FilePdf, Trash, UploadSimple } from "./icons"

/**
 * Property controls for the document editor. Each one looks like plain text
 * in the properties block until hovered or focused, the way a document's
 * properties do; every control is still a real, labelled form field.
 */

export const propertyInput =
  "block min-h-9 pointer-coarse:min-h-11 w-full rounded-md bg-transparent px-2 py-1.5 text-[15px] text-ws-ink transition-colors placeholder:text-ws-muted hover:bg-ws-hover focus:bg-ws-page focus:shadow-[inset_0_0_0_1px_var(--color-ws-line),0_0_0_3px_rgb(95_4_3/0.12)] aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--color-ws-danger)]"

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
    const result = await uploadFile(field.bucket ?? "documents", file)
    if (!result.ok) {
      setState({ busy: false, error: result.error })
      return
    }
    onChange(result.url)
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
              field.noThumbnail ? null : (
                // eslint-disable-next-line @next/next/no-img-element -- small preview of the uploaded photo
                <img src={value} alt="" className="h-10 w-14 shrink-0 rounded object-cover" />
              )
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

// The text box is the Word-like editor in rich-text-editor.tsx.
export { BodyEditor } from "./rich-text-editor"
