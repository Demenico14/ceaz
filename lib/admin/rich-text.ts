import type { JSONContent } from "@tiptap/core"
import { fromMarkdown } from "mdast-util-from-markdown"
import type { List, ListItem, Nodes, Paragraph, PhrasingContent, RootContent } from "mdast"
import { classifyMedia, mediaLine } from "../media-embed.ts"

/**
 * The dashboard's Word-like editor (components/admin/rich-text-editor.tsx)
 * edits a document; the database keeps the same Markdown as before, so the
 * website, file clean-up and existing content are unchanged. These two
 * functions convert between them, and only cover what the website shows:
 * paragraphs, ## and ### headings, bulleted and numbered lists, bold,
 * italics, links, line breaks, and photo / gallery / video lines.
 */

export type MediaItem = { src: string; caption: string }

/* ------------------------------------------------------------ Markdown → document */

type Mark = NonNullable<JSONContent["marks"]>[number]

function inline(nodes: PhrasingContent[], marks: Mark[] = []): JSONContent[] {
  const out: JSONContent[] = []
  for (const n of nodes) {
    switch (n.type) {
      case "text":
        if (n.value) out.push({ type: "text", text: n.value, ...(marks.length ? { marks } : {}) })
        break
      case "strong":
        out.push(...inline(n.children, [...marks, { type: "bold" }]))
        break
      case "emphasis":
        out.push(...inline(n.children, [...marks, { type: "italic" }]))
        break
      case "link":
        out.push(...inline(n.children, [...marks, { type: "link", attrs: { href: n.url } }]))
        break
      case "break":
        out.push({ type: "hardBreak" })
        break
      case "inlineCode":
        out.push({ type: "text", text: n.value, ...(marks.length ? { marks } : {}) })
        break
      case "image": {
        // A photo in the middle of a sentence: kept as a link to it, as the website shows it.
        const text = n.alt || "Photo"
        out.push({ type: "text", text, marks: [...marks, { type: "link", attrs: { href: n.url } }] })
        break
      }
      case "html":
        out.push({ type: "text", text: n.value, ...(marks.length ? { marks } : {}) })
        break
      default:
        if ("children" in n) out.push(...inline((n as { children: PhrasingContent[] }).children, marks))
        else if ("value" in n) out.push({ type: "text", text: String((n as { value: unknown }).value) })
    }
  }
  return out
}

/** A paragraph that holds only ![…](…) lines becomes photo, gallery and video blocks. */
function mediaBlocks(p: Paragraph): JSONContent[] | null {
  const imgs = p.children.filter((c) => c.type === "image")
  const rest = p.children.filter((c) => c.type !== "image" && !(c.type === "text" && !c.value.trim()) && c.type !== "break")
  if (!imgs.length || rest.length) return null
  const blocks: JSONContent[] = []
  let gallery: MediaItem[] = []
  const flush = () => {
    if (gallery.length === 1) blocks.push({ type: "media", attrs: gallery[0] })
    else if (gallery.length > 1) blocks.push({ type: "gallery", attrs: { items: gallery } })
    gallery = []
  }
  for (const img of imgs) {
    if (img.type !== "image") continue
    const item = { src: img.url, caption: img.alt ?? "" }
    if (classifyMedia(img.url)?.kind === "image") gallery.push(item)
    else {
      flush()
      blocks.push({ type: "media", attrs: item })
    }
  }
  flush()
  return blocks
}

function listItem(item: ListItem): JSONContent {
  const content = item.children.flatMap(block)
  return { type: "listItem", content: content.length ? content : [{ type: "paragraph" }] }
}

function list(l: List): JSONContent {
  return l.ordered
    ? { type: "orderedList", attrs: { start: l.start ?? 1 }, content: l.children.map(listItem) }
    : { type: "bulletList", content: l.children.map(listItem) }
}

function block(n: RootContent | Nodes): JSONContent[] {
  switch (n.type) {
    case "paragraph": {
      const media = mediaBlocks(n)
      if (media) return media
      const content = inline(n.children)
      return content.length ? [{ type: "paragraph", content }] : []
    }
    case "heading": {
      // The page title is the h1, so # becomes ## and #### or smaller becomes ###.
      const level = n.depth <= 2 ? 2 : 3
      const content = inline(n.children)
      return [{ type: "heading", attrs: { level }, ...(content.length ? { content } : {}) }]
    }
    case "list":
      return [list(n)]
    case "blockquote":
      return n.children.flatMap(block)
    case "code":
      return n.value ? [{ type: "paragraph", content: [{ type: "text", text: n.value }] }] : []
    case "html":
      return n.value.trim() ? [{ type: "paragraph", content: [{ type: "text", text: n.value }] }] : []
    default:
      return []
  }
}

/** Marks in one fixed order (link, bold, italic), as the editor keeps them. */
function sortMarks(n: JSONContent): JSONContent {
  if (n.marks) n.marks = [...n.marks].sort((a, b) => markRank(a.type) - markRank(b.type))
  if (n.content) n.content = n.content.map(sortMarks)
  return n
}
const markRank = (t: string) => ["link", "bold", "italic"].indexOf(t)

export function markdownToDoc(md: string): JSONContent {
  const tree = fromMarkdown(md ?? "")
  const content = tree.children.flatMap(block).map(sortMarks)
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] }
}

/* ------------------------------------------------------------ document → Markdown */

/** Backslash-escape what Markdown would otherwise read as formatting. */
function escapeText(text: string, atLineStart: boolean): string {
  let s = text
    .replace(/\\/g, "\\\\")
    .replace(/([*`])/g, "\\$1")
    // An underscore inside a word (ceaz_consent) is never formatting; only escape it at a word's edge.
    .replace(/_/g, (m, i: number, str: string) => (/[\p{L}\p{N}]/u.test(str[i - 1] ?? "") && /[\p{L}\p{N}]/u.test(str[i + 1] ?? "") ? m : "\\_"))
    .replace(/<(?=[A-Za-z/!?])/g, "\\<")
    .replace(/\](?=\()/g, "\\]")
  // A line that starts like a heading, list or quote must stay ordinary text.
  const lineStart = (line: string) =>
    line.replace(/^(\s*)(#{1,6}(?=\s|$)|[-+>](?=\s)|\d+(?=[.)]\s))/, (_m, sp: string, marker: string) =>
      /^\d/.test(marker) ? `${sp}${marker}\\` : `${sp}\\${marker}`,
    )
  s = s
    .split("\n")
    .map((line, i) => (i === 0 && !atLineStart ? line : lineStart(line)))
    .join("\n")
  return s
}

const markOrder = ["link", "bold", "italic"]
const open = (m: Mark) => (m.type === "bold" ? "**" : m.type === "italic" ? "*" : m.type === "link" ? "[" : "")
const close = (m: Mark) =>
  m.type === "bold" ? "**" : m.type === "italic" ? "*" : m.type === "link" ? `](${String(m.attrs?.href ?? "")})` : ""
const sameMark = (a: Mark, b: Mark) => a.type === b.type && (a.type !== "link" || a.attrs?.href === b.attrs?.href)

function serializeInline(nodes: JSONContent[] = []): string {
  let out = ""
  const stack: Mark[] = []
  const closeTo = (keep: number) => {
    // Delimiters can't sit next to spaces, so trailing spaces move outside.
    const trailing = out.match(/[ \t]+$/)?.[0] ?? ""
    if (stack.length > keep) out = out.slice(0, out.length - trailing.length)
    while (stack.length > keep) out += close(stack.pop()!)
    if (trailing && out.slice(-trailing.length) !== trailing) out += trailing
  }
  for (const n of nodes) {
    if (n.type === "hardBreak") {
      closeTo(0)
      out += "\\\n"
      continue
    }
    if (n.type !== "text" || !n.text) continue
    const marks = [...(n.marks ?? [])]
      .filter((m) => markOrder.includes(m.type))
      .sort((a, b) => markOrder.indexOf(a.type) - markOrder.indexOf(b.type))
    // Keep open what both share (in order); close the rest.
    let keep = 0
    while (keep < stack.length && keep < marks.length && sameMark(stack[keep], marks[keep])) keep++
    closeTo(keep)
    let text = escapeText(n.text, out === "" || out.endsWith("\n"))
    if (marks.length > stack.length) {
      const lead = text.match(/^[ \t]+/)?.[0] ?? ""
      out += lead
      text = text.slice(lead.length)
      for (const m of marks.slice(stack.length)) {
        out += open(m)
        stack.push(m)
      }
    }
    out += text
  }
  closeTo(0)
  return out
}

function serializeBlocks(nodes: JSONContent[] = [], indent = ""): string[] {
  const out: string[] = []
  for (const n of nodes) {
    switch (n.type) {
      case "paragraph": {
        const text = serializeInline(n.content)
        if (text.trim()) out.push(text)
        break
      }
      case "heading": {
        const text = serializeInline(n.content)
        if (text.trim()) out.push(`${"#".repeat(n.attrs?.level === 3 ? 3 : 2)} ${text}`)
        break
      }
      case "bulletList":
      case "orderedList": {
        const start = Number(n.attrs?.start ?? 1)
        const lines = (n.content ?? []).map((item, i) => {
          const marker = n.type === "orderedList" ? `${start + i}. ` : "- "
          const pad = " ".repeat(marker.length)
          const inner = serializeBlocks(item.content)
          // A nested list follows its line directly; other blocks get a blank line.
          const joined = inner.reduce((acc, b, k) => (k === 0 ? b : acc + (/^(\s*)(- |\d+\. )/.test(b) ? "\n" : "\n\n") + b), "")
          const body = joined.split("\n").map((l, j) => (j === 0 ? l : l ? pad + l : l)).join("\n")
          return marker + body
        })
        out.push(lines.join("\n"))
        break
      }
      case "media":
        if (n.attrs?.src) out.push(mediaLine(String(n.attrs.src), String(n.attrs.caption ?? "")))
        break
      case "gallery": {
        const items = ((n.attrs?.items ?? []) as MediaItem[]).filter((i) => i.src)
        if (items.length) out.push(items.map((i) => mediaLine(i.src, i.caption)).join("\n"))
        break
      }
      default:
        if (n.content) out.push(...serializeBlocks(n.content, indent))
    }
  }
  return out
}

export function docToMarkdown(doc: JSONContent): string {
  return serializeBlocks(doc.content).join("\n\n").trim()
}

/* ------------------------------------------------------------ pasting */

/**
 * Tidies HTML pasted from Word, Google Docs or an email before the editor
 * reads it: a top-level heading (Heading 1) becomes a heading, smaller ones a
 * subheading, and each table row becomes its own line with the cells
 * separated by " · " (the website has no tables). Everything else the editor
 * doesn't support (fonts, colours, pictures) it drops by itself.
 */
export function cleanPastedHtml(html: string): string {
  return html
    .replace(/<h1(\s[^>]*)?>/gi, "<h2>")
    .replace(/<\/h1>/gi, "</h2>")
    .replace(/<h[4-6](\s[^>]*)?>/gi, "<h3>")
    .replace(/<\/h[4-6]>/gi, "</h3>")
    .replace(/<\/t[dh]>\s*(?=<t[dh][\s>])/gi, " · ")
    .replace(/<tr(\s[^>]*)?>/gi, "<p>")
    .replace(/<\/tr>/gi, "</p>")
    .replace(/<\/?(table|thead|tbody|tfoot|colgroup|col|caption)(\s[^>]*)?>/gi, "")
    .replace(/<\/?t[dh](\s[^>]*)?>/gi, "")
}
