"use client"

import { useMemo, useRef, useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createUpload, deleteMedia, type ActionResult } from "@/app/admin/actions"
import type { MediaFile } from "@/lib/admin/media"
import { Banner } from "./list-toolbar"
import { confirmAction, withReauth } from "./safety"
import { EmptyState, WorkspaceHeader, buttonClass, shortDate } from "./ui"
import { ArrowSquareOut, Check, CircleNotch, FilePdf, LinkSimple, MagnifyingGlass, Trash, UploadSimple } from "./icons"

type Filter = "all" | "images" | "documents" | "unused"

const size = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

/** A readable name from the stored file name ("2026-11-16/annual-report-3f9a2c1d.pdf" → "annual report"). */
const niceName = (name: string) => {
  const words = name.replace(/-[0-9a-f]{8}(?=\.[a-z]+$)/i, "").replace(/\.[a-z]+$/i, "").replace(/[-_]+/g, " ")
  return words === words.toLowerCase() ? words.charAt(0).toUpperCase() + words.slice(1) : words
}

/**
 * The media library: every uploaded PDF and photo as a gallery. Filter by
 * type or "Not used", search by name, copy a file's link, open it, upload
 * new files, and (admins) delete files the website no longer uses.
 */
export function MediaLibrary({ files, isAdmin }: { files: MediaFile[]; isAdmin: boolean }) {
  const router = useRouter()
  const [filter, setFilter] = useState<Filter>("all")
  const [q, setQ] = useState("")
  const [result, setResult] = useState<ActionResult | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [pending, start] = useTransition()
  const input = useRef<HTMLInputElement>(null)

  const counts = {
    all: files.length,
    images: files.filter((f) => f.bucket === "images").length,
    documents: files.filter((f) => f.bucket === "documents").length,
    unused: files.filter((f) => f.usedBy.length === 0).length,
  }
  const shown = useMemo(() => {
    const term = q.trim().toLowerCase()
    return files.filter(
      (f) =>
        (filter === "all" || (filter === "unused" ? f.usedBy.length === 0 : f.bucket === filter)) &&
        (!term || niceName(f.name).toLowerCase().includes(term)),
    )
  }, [files, filter, q])

  async function upload(list: FileList | null) {
    if (!list?.length) return
    setUploading(true)
    setResult(null)
    let done = 0
    for (const file of Array.from(list)) {
      const bucket = file.type === "application/pdf" ? "documents" : "images"
      const ticket = await createUpload({ bucket, name: file.name, type: file.type, size: file.size })
      if (!ticket.ok || !ticket.uploadUrl) {
        setResult(ticket.ok ? { ok: false, error: "Upload could not start." } : { ok: false, error: `${file.name}: ${ticket.error}` })
        break
      }
      const res = await fetch(ticket.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file })
      if (!res.ok) {
        setResult({ ok: false, error: `${file.name} didn't upload. Check your connection and try again.` })
        break
      }
      done++
    }
    setUploading(false)
    if (done) {
      setResult({ ok: true, message: `${done} ${done === 1 ? "file" : "files"} uploaded.` })
      router.refresh()
    }
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(url)
      setTimeout(() => setCopied((c) => (c === url ? null : c)), 1800)
    } catch {
      setResult({ ok: false, error: "Couldn't copy. Open the file and copy the address from the browser instead." })
    }
  }

  async function remove(f: MediaFile) {
    const ok = await confirmAction({
      title: `Delete "${niceName(f.name)}"?`,
      body: "The file is deleted for good. Anyone with its link will no longer be able to open it.",
      action: "Delete file",
    })
    if (!ok) return
    start(async () => {
      const r = await withReauth(() => deleteMedia(f.bucket, f.path))
      setResult(r)
      if (r.ok) router.refresh()
    })
  }

  const tabs: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "images", label: "Photos" },
    { key: "documents", label: "PDFs" },
    { key: "unused", label: "Not used" },
  ]

  return (
    <>
      <WorkspaceHeader
        title="Media"
        description="Every PDF and photo uploaded to the website, and where each one is used. Files used on a page can't be deleted until that page stops using them."
        actions={
          <>
            <input
              ref={input}
              type="file"
              multiple
              accept="application/pdf,image/jpeg,image/png,image/webp"
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={(e) => {
                void upload(e.target.files)
                e.target.value = ""
              }}
            />
            <button type="button" disabled={uploading} onClick={() => input.current?.click()} className={buttonClass("primary")}>
              {uploading ? <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> : <UploadSimple className="h-4 w-4" aria-hidden />}
              {uploading ? "Uploading…" : "Upload"}
            </button>
          </>
        }
      />

      {result && <Banner kind={result.ok ? "ok" : "error"}>{result.ok ? result.message : result.error}</Banner>}

      <div className="mb-5 flex flex-wrap items-center gap-3 border-b border-ws-line pb-3">
        <div role="group" aria-label="Show" className="flex flex-wrap gap-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              aria-pressed={filter === t.key}
              onClick={() => setFilter(t.key)}
              className={buttonClass("quiet", filter === t.key ? "bg-ws-hover font-semibold" : "text-ws-muted")}
            >
              {t.label}
              <span className="tabular-nums text-ws-muted">{counts[t.key]}</span>
            </button>
          ))}
        </div>
        <label className="relative ml-auto block w-full sm:w-64">
          <span className="sr-only">Search files by name</span>
          <MagnifyingGlass className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ws-muted" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search file names"
            className="h-9 pointer-coarse:h-11 w-full rounded-md bg-ws-side pl-8 pr-3 text-sm placeholder:text-ws-muted hover:bg-ws-hover focus:bg-ws-page focus:shadow-[inset_0_0_0_1px_var(--color-ws-line)]"
          />
        </label>
      </div>

      {files.length === 0 ? (
        <EmptyState
          title="No files yet"
          body="PDFs added to the CBA library and photos added to Leadership or Membership fees appear here. You can also upload them here first and use them later."
        />
      ) : shown.length === 0 ? (
        <p className="py-10 text-center text-sm text-ws-muted">Nothing matches. Try another word or show all files.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((f) => {
            const used = f.usedBy.length > 0
            return (
              <li key={`${f.bucket}/${f.path}`} className="group flex flex-col overflow-hidden rounded-xl border border-ws-line bg-ws-page transition-shadow hover:shadow-[0_2px_10px_-4px_rgb(0_0_0/0.15)]">
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="relative block aspect-[4/3] bg-ws-side">
                  {f.bucket === "images" ? (
                    <Image src={f.url} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px" className="object-cover" />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center text-ws-muted">
                      <FilePdf weight="duotone" className="h-14 w-14 text-ws-danger/80" aria-hidden />
                    </span>
                  )}
                  <span className="sr-only">Open {niceName(f.name)} (opens in a new tab)</span>
                </a>
                <div className="flex flex-1 flex-col gap-2 p-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-medium" title={f.name}>
                      {niceName(f.name)}
                    </p>
                    <p className="text-[13px] text-ws-muted tabular-nums">
                      {f.bucket === "documents" ? "PDF" : f.type.replace("image/", "").toUpperCase()} · {size(f.size)}
                      {f.uploadedAt && ` · ${shortDate(f.uploadedAt, { relative: true })}`}
                    </p>
                  </div>
                  <div className="text-[13px]">
                    {used ? (
                      <ul className="space-y-0.5">
                        {f.usedBy.map((u) => (
                          <li key={u.href + u.label} className="truncate">
                            <span className="text-ws-muted">Used in </span>
                            <Link href={u.href} className="underline decoration-ws-line underline-offset-4 hover:decoration-ws-ink">
                              {u.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="inline-flex rounded bg-ws-draft px-1.5 leading-5 text-ws-draft-ink">Not used on the website</span>
                    )}
                  </div>
                  <div className="mt-auto flex items-center gap-1 pt-1">
                    <button type="button" onClick={() => copy(f.url)} className={buttonClass("quiet", "px-2 text-ws-muted")}>
                      {copied === f.url ? <Check className="h-4 w-4 text-ws-live-ink" aria-hidden /> : <LinkSimple className="h-4 w-4" aria-hidden />}
                      <span aria-live="polite">{copied === f.url ? "Copied" : "Copy link"}</span>
                    </button>
                    <a href={f.url} target="_blank" rel="noopener noreferrer" className={buttonClass("quiet", "px-2 text-ws-muted")}>
                      <ArrowSquareOut className="h-4 w-4" aria-hidden /> Open<span className="sr-only"> in a new tab</span>
                    </a>
                    {isAdmin && (
                      <button
                        type="button"
                        disabled={pending || used}
                        title={used ? "In use on the website: change that page first" : undefined}
                        onClick={() => remove(f)}
                        className={buttonClass("danger", "ml-auto w-9 px-0")}
                      >
                        <Trash className="h-4 w-4" aria-hidden />
                        <span className="sr-only">
                          Delete {niceName(f.name)}
                          {used ? " (in use, can't delete)" : ""}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
