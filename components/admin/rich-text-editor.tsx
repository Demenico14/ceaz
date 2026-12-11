"use client"

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react"
import { EditorContent, Node, NodeViewWrapper, ReactNodeViewRenderer, mergeAttributes, useEditor, useEditorState, type NodeViewProps } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { Placeholder } from "@tiptap/extensions"
import { Markdown } from "@/components/site/markdown"
import { classifyMedia } from "@/lib/media-embed"
import { cleanPastedHtml, docToMarkdown, markdownToDoc, type MediaItem } from "@/lib/admin/rich-text"
import { cn } from "@/lib/utils"
import { MediaPanel, uploadFile } from "./media-panel"
import { DocumentPanel } from "./document-panel"
import { moveBlock, selectedBlockPosition } from "@/lib/admin/move-block"
import { confirmAction } from "./safety"
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  ArrowUp,
  ArrowDown,
  CircleNotch,
  FilePdf,
  Images,
  LinkSimple,
  ListBullets,
  ListNumbers,
  Plus,
  TextB,
  TextHThree,
  TextHTwo,
  TextItalic,
  Trash,
  VideoCamera,
  Warning,
  X,
} from "./icons"

/**
 * The text box for stories, events and legal pages, working like a word
 * processor: bold looks bold, headings look like headings, and photos and
 * videos show as cards with a caption box and a Remove button. What it saves
 * is the same Markdown as before (lib/admin/rich-text.ts), so the website,
 * file clean-up and existing text are unchanged.
 */

/* ------------------------------------------------------------ photo / video blocks */

/** Clicks and typing on a card's own buttons, caption box, links and video stay with them (not the editor). */
function keepControlEvents({ event }: { event: Event }) {
  const target = event.target as HTMLElement | null
  return Boolean(target?.closest?.("button, input, label, a, video, select, textarea"))
}

const Media = Node.create({
  name: "media",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  addAttributes: () => ({ src: { default: "" }, caption: { default: "" } }),
  // Never created by pasting: photos only come in through the Photos button.
  parseHTML: () => [],
  renderHTML: ({ HTMLAttributes }) => ["figure", mergeAttributes(HTMLAttributes, { "data-media": "" })],
  addNodeView: () => ReactNodeViewRenderer(MediaCard, { stopEvent: keepControlEvents }),
})

const Gallery = Node.create({
  name: "gallery",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  addAttributes: () => ({ items: { default: [] } }),
  parseHTML: () => [],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-gallery": "" })],
  addNodeView: () => ReactNodeViewRenderer(GalleryCard, { stopEvent: keepControlEvents }),
})

const captionInput =
  "mt-2 block h-9 pointer-coarse:h-11 w-full rounded-md border border-ws-line bg-ws-page px-2.5 text-[15px] outline-none placeholder:text-ws-muted focus:shadow-[0_0_0_3px_rgb(95_4_3/0.12)]"

function CardFrame({
  selected,
  label,
  editor,
  getPos,
  onRemove,
  children,
}: {
  selected: boolean
  label: string
  editor: NodeViewProps["editor"]
  getPos: NodeViewProps["getPos"]
  onRemove: () => void
  children: React.ReactNode
}) {
  // Neighbour changes can enable or disable movement even when this card is unchanged.
  useEditorState({ editor, selector: ({ editor }) => editor.state })
  return (
    <NodeViewWrapper
      contentEditable={false}
      className={cn(
        "my-5 rounded-lg border bg-ws-side p-3 transition-shadow",
        selected ? "border-primary shadow-[0_0_0_3px_rgb(95_4_3/0.12)]" : "border-ws-line",
      )}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span data-drag-handle className="cursor-grab text-[13px] font-medium text-ws-muted" title="Drag to move">
          {label}
        </span>
        <div className="flex items-center gap-1">
          {(["up", "down"] as const).map((direction) => {
            const pos = getPos()
            const enabled = editor.isEditable && typeof pos === "number" && Boolean(moveBlock(editor.state, pos, direction))
            const Icon = direction === "up" ? ArrowUp : ArrowDown
            return (
              <button key={direction} type="button" disabled={!enabled} aria-label={`Move ${label.toLowerCase()} ${direction}`} title={`Move ${direction}`} className="inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-ink disabled:opacity-40" onClick={() => {
                const position = getPos()
                if (!editor.isEditable || typeof position !== "number") return
                const tr = moveBlock(editor.state, position, direction)
                if (tr) { editor.view.dispatch(tr); editor.view.focus() }
              }}>
                <Icon className="h-4 w-4" aria-hidden />
              </button>
            )
          })}
        <button
          type="button"
          disabled={!editor.isEditable}
          onClick={onRemove}
          className="inline-flex h-8 pointer-coarse:h-11 items-center gap-1 rounded-md px-2 text-sm text-ws-muted hover:bg-ws-hover hover:text-ws-ink"
        >
          <Trash className="h-4 w-4" aria-hidden /> Remove
        </button>
        </div>
      </div>
      {children}
    </NodeViewWrapper>
  )
}

async function confirmRemove(what: string) {
  return confirmAction({
    title: `Remove this ${what}?`,
    body: `When you save, it is also deleted from storage (unless another page still uses it). Archiving or unpublishing never deletes files.`,
    action: `Remove ${what}`,
  })
}

function MediaCard({ node, updateAttributes, deleteNode, selected, editor, getPos }: NodeViewProps) {
  const src = String(node.attrs.src ?? "")
  const caption = String(node.attrs.caption ?? "")
  const media = classifyMedia(src)
  const editable = editor.isEditable
  const capId = useId()
  const label =
    media?.kind === "image" ? "Photo" : media?.kind === "video" ? "Video clip" : media?.kind === "youtube" ? "YouTube video" : media?.kind === "facebook" ? "Facebook video" : "Not shown on the website"
  return (
    <CardFrame
      selected={selected}
      label={label}
      editor={editor}
      getPos={getPos}
      onRemove={async () => {
        if (!editable) return
        if (media?.kind === "youtube" || media?.kind === "facebook" || (await confirmRemove(media?.kind === "video" ? "video" : "photo"))) deleteNode()
      }}
    >
      {media?.kind === "image" && (
        // eslint-disable-next-line @next/next/no-img-element -- preview inside the editor
        <img src={src} alt="" className="mx-auto max-h-80 w-auto max-w-full rounded-md bg-ws-page object-contain" />
      )}
      {media?.kind === "video" && (
        <video src={src} controls preload="metadata" playsInline className="mx-auto max-h-80 w-full rounded-md bg-black" />
      )}
      {(media?.kind === "youtube" || media?.kind === "facebook") && (
        <div className="flex items-center gap-3 rounded-md bg-ws-page px-4 py-6">
          <VideoCamera className="h-6 w-6 shrink-0 text-primary" aria-hidden />
          <p className="min-w-0 text-[15px]">
            {media.kind === "youtube" ? "YouTube" : "Facebook"} video, shown as a player on the website.{" "}
            <a href={media.href} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
              Watch it<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      )}
      {!media && (
        <p className="flex items-start gap-2 rounded-md bg-ws-danger-soft px-3 py-3 text-sm text-ws-danger">
          <Warning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          This address can&rsquo;t be shown on the website. Remove it and add the photo or video again with the buttons above.
        </p>
      )}
      <label className="sr-only" htmlFor={capId}>
        Caption
      </label>
      <input
        id={capId}
        value={caption}
        disabled={!editable}
        onChange={(e) => updateAttributes({ caption: e.target.value.replace(/[[\]]/g, "") })}
        placeholder={media?.kind === "image" ? "Caption (optional): what the photo shows" : "Caption (optional)"}
        maxLength={300}
        className={captionInput}
      />
    </CardFrame>
  )
}

function GalleryCard({ node, updateAttributes, deleteNode, selected, editor, getPos }: NodeViewProps) {
  const items = (node.attrs.items ?? []) as MediaItem[]
  const editable = editor.isEditable
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const id = useId()
  const set = (next: MediaItem[]) => (next.length ? updateAttributes({ items: next }) : deleteNode())

  async function addMore(files: File[]) {
    setError(null)
    const added: MediaItem[] = []
    for (const [i, file] of files.entries()) {
      setBusy(`Uploading ${i + 1} of ${files.length}…`)
      const r = await uploadFile("images", file)
      if (!r.ok) {
        setError(`${file.name}: ${r.error}`)
        break
      }
      added.push({ src: r.url, caption: "" })
    }
    setBusy(null)
    if (added.length) set([...items, ...added])
  }

  return (
    <CardFrame
      selected={selected}
      label={`Gallery of ${items.length} photos`}
      editor={editor}
      getPos={getPos}
      onRemove={async () => {
        if (editable && (await confirmRemove("gallery"))) deleteNode()
      }}
    >
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {items.map((it, i) => (
          <li key={it.src + i} className="group relative aspect-[4/3] overflow-hidden rounded-md bg-ws-page">
            {/* eslint-disable-next-line @next/next/no-img-element -- preview inside the editor */}
            <img src={it.src} alt="" className="h-full w-full object-cover" />
            {editable && (
              <button
                type="button"
                onClick={async () => {
                  if (await confirmRemove("photo")) set(items.filter((_, j) => j !== i))
                }}
                className="absolute top-1 right-1 inline-flex h-7 w-7 pointer-coarse:h-9 pointer-coarse:w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
                <span className="sr-only">Remove photo {i + 1}</span>
              </button>
            )}
          </li>
        ))}
        {editable && (
          <li>
            <label
              htmlFor={`${id}-more`}
              className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-ws-line text-sm text-ws-muted hover:bg-ws-hover hover:text-ws-ink has-[:focus-visible]:outline-2"
            >
              {busy ? <CircleNotch className="h-5 w-5 animate-spin" aria-hidden /> : <Plus className="h-5 w-5" aria-hidden />}
              {busy ?? "Add photos"}
              <input
                id={`${id}-more`}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                disabled={Boolean(busy)}
                className="sr-only"
                onChange={(e) => {
                  const files = [...(e.target.files ?? [])]
                  e.target.value = ""
                  if (files.length) void addMore(files)
                }}
              />
            </label>
          </li>
        )}
      </ul>
      {error && (
        <p role="alert" className="mt-2 text-sm text-ws-danger">
          {error}
        </p>
      )}
      <label className="sr-only" htmlFor={`${id}-cap`}>
        Gallery caption
      </label>
      <input
        id={`${id}-cap`}
        value={items[0]?.caption ?? ""}
        disabled={!editable}
        onChange={(e) => set(items.map((it, j) => (j === 0 ? { ...it, caption: e.target.value.replace(/[[\]]/g, "") } : it)))}
        placeholder="Caption for the gallery (optional)"
        maxLength={300}
        className={captionInput}
      />
    </CardFrame>
  )
}

/* ------------------------------------------------------------ link panel */

function LinkPanel({ initial, onApply, onRemove, onClose }: { initial: string; onApply: (href: string) => void; onRemove?: () => void; onClose: () => void }) {
  const [href, setHref] = useState(initial)
  const [error, setError] = useState<string | null>(null)
  const id = useId()
  function apply() {
    let v = href.trim()
    if (!v) return setError("Paste or type the web address.")
    if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(v)) v = `https://${v}`
    if (!/^(https?:\/\/[^\s]+|\/(?!\/)[^\s]*|mailto:[^\s]+|tel:[^\s]+)$/i.test(v)) {
      return setError("Use a full web address (https://…), a page on this site (/news), or an email address (mailto:…).")
    }
    onApply(v)
  }
  return (
    <div role="group" aria-labelledby={`${id}-t`} className="mb-4 rounded-lg border border-ws-line bg-ws-side p-4">
      <p id={`${id}-t`} className="mb-2 text-[15px] font-semibold text-ws-ink">
        Link the selected words
      </p>
      <div className="flex flex-wrap gap-2">
        <label htmlFor={`${id}-href`} className="sr-only">
          Web address
        </label>
        <input
          id={`${id}-href`}
          autoFocus
          value={href}
          onChange={(e) => setHref(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              apply()
            }
            if (e.key === "Escape") onClose()
          }}
          placeholder="https://… or /news"
          className="block h-9 pointer-coarse:h-11 min-w-0 flex-1 basis-60 rounded-md border border-ws-line bg-ws-page px-2.5 text-[15px] outline-none focus:shadow-[0_0_0_3px_rgb(95_4_3/0.12)]"
        />
        <button type="button" onClick={apply} className="inline-flex h-9 pointer-coarse:h-11 items-center rounded-md bg-primary px-3 text-sm font-medium text-white hover:bg-primary-hover">
          {initial ? "Update link" : "Add link"}
        </button>
        {onRemove && (
          <button type="button" onClick={onRemove} className="inline-flex h-9 pointer-coarse:h-11 items-center rounded-md px-3 text-sm font-medium text-ws-muted hover:bg-ws-hover hover:text-ws-ink">
            Remove link
          </button>
        )}
        <button type="button" onClick={onClose} className="inline-flex h-9 pointer-coarse:h-11 items-center rounded-md px-3 text-sm text-ws-muted hover:bg-ws-hover hover:text-ws-ink">
          Cancel
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-ws-danger">
          {error}
        </p>
      )}
    </div>
  )
}

/* ------------------------------------------------------------ the editor */

/** Styles for the editable text: close to how the website shows it. */
const contentClass = cn(
  "min-h-56 py-1 font-sans text-[16px] leading-[1.7] text-ws-ink outline-none",
  "[&_p]:my-3 [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:font-semibold",
  "[&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_li_p]:my-0 [&_li]:marker:text-primary",
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2",
  "[&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-left [&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:text-ws-muted [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
)

type Panel = "photos" | "video" | "documents" | "link" | null

const noop = () => () => {}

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
  /** Offer photos, videos and PDF document uploads in the text. */
  media?: boolean
}) {
  const id = useId()
  const wrapper = useRef<HTMLElement>(null)
  const lastEmitted = useRef(value)
  const [preview, setPreview] = useState(false)
  const [panel, setPanel] = useState<Panel>(null)

  const instance = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        underline: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Placeholder.configure({ placeholder }),
      Media,
      Gallery,
    ],
    content: markdownToDoc(value),
    editorProps: {
      transformPastedHTML: cleanPastedHtml,
      attributes: {
        id,
        class: contentClass,
        role: "textbox",
        // The dashboard's red focus ring is for buttons and fields; around the whole text it looks like an error.
        style: "outline: none",
        "aria-multiline": "true",
        "aria-label": label,
        ...(invalid ? { "aria-invalid": "true" } : {}),
        ...(error ? { "aria-describedby": `${id}-error` } : {}),
      },
    },
    onUpdate: ({ editor }) => {
      const md = docToMarkdown(editor.getJSON())
      if (md === lastEmitted.current) return
      lastEmitted.current = md
      onChange(md)
    },
  })

  // Only drawn once in the browser, so the server's HTML and the first browser render match.
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  const editor = mounted ? instance : null

  // Text replaced from outside (e.g. after reloading the entry): show it.
  useEffect(() => {
    if (!editor || value === lastEmitted.current) return
    lastEmitted.current = value
    editor.commands.setContent(markdownToDoc(value), { emitUpdate: false })
  }, [editor, value])

  // Read-only pages wrap the editor in a disabled fieldset; a text box like this one has to be told.
  useEffect(() => {
    if (!editor) return
    const locked = Boolean(wrapper.current?.closest("fieldset:disabled"))
    if (editor.isEditable === locked) editor.setEditable(!locked)
  })

  const can = Boolean(editor?.isEditable) && !preview
  const toggle = (name: Exclude<Panel, null>) => setPanel((p) => (p === name ? null : name))

  function insertMedia(items: MediaItem[]) {
    if (!editor || !items.length) return
    const isPhotos = classifyMedia(items[0].src)?.kind === "image"
    const node =
      isPhotos && items.length > 1
        ? { type: "gallery", attrs: { items } }
        : { type: "media", attrs: items[0] }
    editor.chain().focus().insertContent(node).run()
    setPanel(null)
    setPreview(false)
  }

  const tools: { label: string; Icon: typeof TextB; active?: boolean; run: () => void; disabled?: boolean }[] = editor
    ? [
        { label: "Bold", Icon: TextB, active: editor.isActive("bold"), run: () => editor.chain().focus().toggleBold().run() },
        { label: "Italic", Icon: TextItalic, active: editor.isActive("italic"), run: () => editor.chain().focus().toggleItalic().run() },
        {
          label: "Link",
          Icon: LinkSimple,
          active: editor.isActive("link") || panel === "link",
          run: () => toggle("link"),
        },
        { label: "Heading", Icon: TextHTwo, active: editor.isActive("heading", { level: 2 }), run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
        { label: "Subheading", Icon: TextHThree, active: editor.isActive("heading", { level: 3 }), run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
        { label: "Bulleted list", Icon: ListBullets, active: editor.isActive("bulletList"), run: () => editor.chain().focus().toggleBulletList().run() },
        { label: "Numbered list", Icon: ListNumbers, active: editor.isActive("orderedList"), run: () => editor.chain().focus().toggleOrderedList().run() },
      ]
    : []

  const iconButton =
    "inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-ink disabled:opacity-40 aria-pressed:bg-ws-select aria-pressed:text-primary"

  const linkHref = editor?.getAttributes("link").href as string | undefined
  const hasSelection = editor ? !editor.state.selection.empty : false

  return (
    <section ref={wrapper} aria-labelledby={`${id}-label`}>
      <div className="sticky top-12 z-10 -mx-2 mb-2 flex flex-wrap items-center gap-0.5 bg-ws-page/95 px-1 py-1 backdrop-blur-[2px] lg:top-[57px]">
        <h2 id={`${id}-label`} className="sr-only">
          {label}
        </h2>
        <div role="toolbar" aria-label="Formatting" aria-controls={id} className="flex flex-wrap gap-0.5">
          {tools.map((t) => (
            <button
              key={t.label}
              type="button"
              disabled={!can}
              aria-pressed={t.active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={t.run}
              title={t.label}
              className={iconButton}
            >
              <t.Icon className="h-[18px] w-[18px]" aria-hidden />
              <span className="sr-only">{t.label}</span>
            </button>
          ))}
          {media && (
            <>
              <span aria-hidden className="mx-1 my-1.5 w-px bg-ws-line" />
              {(
                [
                  ["photos", "Photos", Images],
                  ["video", "Video", VideoCamera],
                  ["documents", "Documents", FilePdf],
                ] as const
              ).map(([key, text, Icon]) => (
                <button
                  key={key}
                  type="button"
                  disabled={!can}
                  aria-expanded={panel === key}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => toggle(key)}
                  className={cn(
                    "inline-flex h-8 pointer-coarse:h-11 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-ws-muted hover:bg-ws-hover hover:text-ws-ink disabled:opacity-40",
                    panel === key && "bg-ws-hover text-ws-ink",
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                  {text}
                </button>
              ))}
            </>
          )}
          <span aria-hidden className="mx-1 my-1.5 w-px bg-ws-line" />
          {media && (["up", "down"] as const).map((direction) => {
            const Icon = direction === "up" ? ArrowUp : ArrowDown
            return (
              <button key={direction} type="button" disabled={!can || !editor || !moveBlock(editor.state, selectedBlockPosition(editor.state), direction)} title={`Move block ${direction}`} aria-label={`Move block ${direction}`} className={iconButton} onMouseDown={(e) => e.preventDefault()} onClick={() => {
                if (!editor?.isEditable) return
                const tr = moveBlock(editor.state, selectedBlockPosition(editor.state), direction)
                if (tr) { editor.view.dispatch(tr); editor.view.focus() }
              }}>
                <Icon className="h-[18px] w-[18px]" aria-hidden />
              </button>
            )
          })}
          <button
            type="button"
            disabled={!can || !editor?.can().undo()}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor?.chain().focus().undo().run()}
            title="Undo"
            className={iconButton}
          >
            <ArrowCounterClockwise className="h-[18px] w-[18px]" aria-hidden />
            <span className="sr-only">Undo</span>
          </button>
          <button
            type="button"
            disabled={!can || !editor?.can().redo()}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor?.chain().focus().redo().run()}
            title="Redo"
            className={iconButton}
          >
            <ArrowClockwise className="h-[18px] w-[18px]" aria-hidden />
            <span className="sr-only">Redo</span>
          </button>
        </div>
        <div className="ml-auto flex rounded-md bg-ws-side p-0.5 text-sm" role="group" aria-label="View">
          {(["Write", "Preview"] as const).map((mode) => {
            const active = (mode === "Preview") === preview
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setPreview(mode === "Preview")
                  setPanel(null)
                }}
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

      {panel === "link" && editor && (
        hasSelection || linkHref ? (
          <LinkPanel
            initial={linkHref ?? ""}
            onApply={(href) => {
              editor.chain().focus().extendMarkRange("link").setLink({ href }).run()
              setPanel(null)
            }}
            onRemove={linkHref ? () => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run()
              setPanel(null)
            } : undefined}
            onClose={() => setPanel(null)}
          />
        ) : (
          <p className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-ws-line bg-ws-side px-4 py-3 text-[15px]">
            First select the words you want to turn into a link, then press the link button again.
            <button type="button" onClick={() => setPanel(null)} className="shrink-0 text-sm text-ws-muted underline">
              OK
            </button>
          </p>
        )
      )}
      {(panel === "photos" || panel === "video") && <MediaPanel kind={panel} onInsert={insertMedia} onClose={() => setPanel(null)} />}
      {panel === "documents" && editor && (
        <DocumentPanel
          onInsert={({ url, label }) => {
            if (!editor.isEditable) return
            editor.chain().focus().insertContent({
              type: "paragraph",
              content: [{ type: "text", text: label, marks: [{ type: "link", attrs: { href: url } }] }],
            }).run()
            setPanel(null)
          }}
          onClose={() => setPanel(null)}
        />
      )}

      {preview ? (
        <div className="min-h-40 py-1">
          {value.trim() ? <Markdown>{value}</Markdown> : <p className="text-ws-muted">Nothing to preview yet.</p>}
        </div>
      ) : (
        <EditorContent editor={editor} className={cn(!editor && "min-h-56")} />
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-ws-danger">
          {error}
        </p>
      )}
    </section>
  )
}
