"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { createUpload } from "@/app/admin/actions"
import type { Field } from "@/lib/admin/collections"
import { Markdown } from "@/components/site/markdown"
import { VIDEO_MAX_BYTES, classifyMedia, mediaLine } from "@/lib/media-embed"
import { cn } from "@/lib/utils"
import { confirmAction } from "./safety"
import {
  CircleNotch,
  FilePdf,
  Images,
  LinkSimple,
  ListBullets,
  ListNumbers,
  TextB,
  TextHThree,
  TextHTwo,
  TextItalic,
  Trash,
  UploadSimple,
  VideoCamera,
  X,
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

/** Uploads one file straight to Supabase Storage and returns its public address. */
async function uploadFile(
  bucket: "documents" | "images" | "videos",
  file: File,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const ticket = await createUpload({ bucket, name: file.name, type: file.type, size: file.size })
  if (!ticket.ok || !ticket.uploadUrl || !ticket.publicUrl) return { ok: false, error: ticket.ok ? "Upload could not start." : ticket.error }
  const res = await fetch(ticket.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file })
  if (!res.ok) return { ok: false, error: "The upload failed. Check your connection and try again." }
  return { ok: true, url: ticket.publicUrl }
}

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
  media = false,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  invalid?: boolean
  error?: string
  label?: string
  /** Offer "Photos" and "Video" buttons that place media in the text. */
  media?: boolean
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [preview, setPreview] = useState(false)
  const [panel, setPanel] = useState<"photos" | "video" | null>(null)
  // Where the cursor was when a media panel opened, so the media goes there.
  const insertAt = useRef<[number, number] | null>(null)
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

  function openPanel(next: "photos" | "video") {
    const t = ref.current
    insertAt.current = t ? [t.selectionStart, t.selectionEnd] : [value.length, value.length]
    setPanel((p) => (p === next ? null : next))
  }

  /** Puts a block (one or more media lines) on its own lines at the remembered cursor. */
  function insertBlock(block: string) {
    const [a, b] = insertAt.current ?? [value.length, value.length]
    const before = value.slice(0, a).replace(/\s*$/, "")
    const after = value.slice(b).replace(/^\s*/, "")
    const head = before ? `${before}\n\n` : ""
    const next = `${head}${block}\n\n${after}`
    const caret = head.length + block.length + 2
    pending.current = [caret, caret]
    insertAt.current = [caret, caret]
    onChange(after ? next : next.replace(/\s*$/, "\n"))
    setPanel(null)
    setPreview(false)
    requestAnimationFrame(() => ref.current?.focus())
  }

  return (
    <section aria-labelledby={`${id}-label`}>
      <div className="sticky top-12 z-10 -mx-2 mb-2 flex flex-wrap items-center gap-0.5 bg-ws-page/95 px-1 py-1 backdrop-blur-[2px] lg:top-[57px]">
        <h2 id={`${id}-label`} className="sr-only">
          {label}
        </h2>
        <div role="toolbar" aria-label="Formatting" aria-controls={id} className="flex flex-wrap gap-0.5">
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
          {media && (
            <>
              <span aria-hidden className="mx-1 my-1.5 w-px bg-ws-line" />
              {(
                [
                  ["photos", "Photos", Images],
                  ["video", "Video", VideoCamera],
                ] as const
              ).map(([key, text, Icon]) => (
                <button
                  key={key}
                  type="button"
                  aria-expanded={panel === key}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => openPanel(key)}
                  className={cn(
                    "inline-flex h-8 pointer-coarse:h-11 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-ws-muted hover:bg-ws-hover hover:text-ws-ink",
                    panel === key && "bg-ws-hover text-ws-ink",
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                  {text}
                </button>
              ))}
            </>
          )}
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
      {panel && <MediaPanel kind={panel} onInsert={insertBlock} onClose={() => setPanel(null)} />}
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

/**
 * "Photos" / "Video" panel under the body toolbar. Photos: choose one or more
 * (several at once become a gallery). Video: paste a YouTube or Facebook link,
 * or upload a short MP4 clip. Each is written into the text as one line,
 * ![Caption](address), which the Preview and the website show as media.
 */
function MediaPanel({
  kind,
  onInsert,
  onClose,
}: {
  kind: "photos" | "video"
  onInsert: (block: string) => void
  onClose: () => void
}) {
  const id = useId()
  const [caption, setCaption] = useState("")
  const [link, setLink] = useState("")
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function addPhotos(files: File[]) {
    setError(null)
    const urls: string[] = []
    for (const [i, file] of files.entries()) {
      setBusy(files.length > 1 ? `Uploading photo ${i + 1} of ${files.length}…` : "Uploading photo…")
      const result = await uploadFile("images", file)
      if (!result.ok) {
        setBusy(null)
        setError(`${file.name}: ${result.error}`)
        if (urls.length) onInsert(urls.map((u, j) => mediaLine(u, j === 0 ? caption : "")).join("\n"))
        return
      }
      urls.push(result.url)
    }
    setBusy(null)
    // One line per photo with no empty line between: shown as a gallery. The caption goes on the first.
    onInsert(urls.map((u, j) => mediaLine(u, j === 0 ? caption : "")).join("\n"))
  }

  async function addClip(file: File) {
    setError(null)
    if (file.type !== "video/mp4") return setError("Choose an MP4 video. Most phones can save or share clips as MP4.")
    if (file.size > VIDEO_MAX_BYTES) return setError("This clip is over 50 MB. Shorten it, or upload it to YouTube and paste the link.")
    setBusy("Uploading video… keep this page open.")
    const result = await uploadFile("videos", file)
    setBusy(null)
    if (!result.ok) return setError(result.error)
    onInsert(mediaLine(result.url, caption))
  }

  function addLink() {
    const media = classifyMedia(link)
    if (!media || (media.kind !== "youtube" && media.kind !== "facebook")) {
      setError("Paste the link to a YouTube or Facebook video, e.g. https://www.youtube.com/watch?v=…")
      return
    }
    onInsert(mediaLine(media.href, caption))
  }

  const fileButton =
    "inline-flex h-9 pointer-coarse:h-11 cursor-pointer items-center gap-1.5 rounded-md border border-ws-line bg-ws-page px-3 text-sm font-medium hover:bg-ws-hover has-[:focus-visible]:outline-2 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50"

  return (
    <div
      role="group"
      aria-labelledby={`${id}-title`}
      className="mb-4 rounded-lg border border-ws-line bg-ws-side p-4"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p id={`${id}-title`} className="text-[15px] font-semibold text-ws-ink">
            {kind === "photos" ? "Add photos" : "Add a video"}
          </p>
          <p className="mt-0.5 text-sm text-ws-muted">
            {kind === "photos"
              ? "Goes where your cursor was. Choose several photos at once to show them as a gallery."
              : "Goes where your cursor was. Paste a YouTube or Facebook link, or upload a short MP4 clip."}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 shrink-0 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-ink"
        >
          <X className="h-4 w-4" aria-hidden />
          <span className="sr-only">Close</span>
        </button>
      </div>

      <label htmlFor={`${id}-caption`} className="mb-1 block text-sm font-medium text-ws-ink">
        Caption <span className="font-normal text-ws-muted">(optional)</span>
      </label>
      <input
        id={`${id}-caption`}
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        maxLength={300}
        placeholder={kind === "photos" ? "What the photo shows" : "What the video is about"}
        className="mb-4 block h-9 pointer-coarse:h-11 w-full rounded-md border border-ws-line bg-ws-page px-2.5 text-[15px] outline-none focus:shadow-[0_0_0_3px_rgb(95_4_3/0.12)]"
      />

      {kind === "photos" ? (
        <label className={fileButton}>
          {busy ? <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> : <UploadSimple className="h-4 w-4" aria-hidden />}
          {busy ?? "Choose photos"}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={Boolean(busy)}
            className="sr-only"
            onChange={(e) => {
              const files = [...(e.target.files ?? [])]
              e.target.value = ""
              if (files.length) void addPhotos(files)
            }}
          />
        </label>
      ) : (
        <div className="space-y-4">
          <div>
            <label htmlFor={`${id}-link`} className="mb-1 block text-sm font-medium text-ws-ink">
              YouTube or Facebook link
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id={`${id}-link`}
                type="url"
                inputMode="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addLink()
                  }
                }}
                placeholder="https://www.youtube.com/watch?v=…"
                className="block h-9 pointer-coarse:h-11 min-w-0 flex-1 basis-60 rounded-md border border-ws-line bg-ws-page px-2.5 text-[15px] outline-none focus:shadow-[0_0_0_3px_rgb(95_4_3/0.12)]"
              />
              <button
                type="button"
                onClick={addLink}
                disabled={!link.trim() || Boolean(busy)}
                className="inline-flex h-9 pointer-coarse:h-11 items-center rounded-md bg-primary px-3 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
              >
                Add video link
              </button>
            </div>
          </div>
          <div>
            <p className="mb-1 text-sm font-medium text-ws-ink">Or upload a clip</p>
            <label className={fileButton}>
              {busy ? <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> : <UploadSimple className="h-4 w-4" aria-hidden />}
              {busy ?? "Upload MP4 (up to 50 MB)"}
              <input
                type="file"
                accept="video/mp4"
                disabled={Boolean(busy)}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ""
                  if (file) void addClip(file)
                }}
              />
            </label>
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-ws-danger">
          {error}
        </p>
      )}
      <p className="sr-only" role="status">
        {busy ?? ""}
      </p>
    </div>
  )
}
