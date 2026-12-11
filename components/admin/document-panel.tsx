"use client"

import { useId, useState } from "react"
import { uploadFile } from "./media-panel"
import { CircleNotch, UploadSimple, X } from "./icons"

/** Documents are ordinary body links, so they survive editing and appear on the public page. */
export function DocumentPanel({ onInsert, onClose }: {
  onInsert: (document: { url: string; label: string }) => void
  onClose: () => void
}) {
  const id = useId()
  const [label, setLabel] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function addDocument(file: File) {
    setError(null)
    if (file.type !== "application/pdf") return setError("Choose a PDF document.")
    if (!file.size || file.size > 25 * 1024 * 1024) return setError("Choose a PDF up to 25 MB that is not empty.")
    setBusy(true)
    try {
      const result = await uploadFile("documents", file)
      if (!result.ok) return setError(result.error)
      onInsert({ url: result.url, label: `${label.trim() || file.name} (PDF)` })
    } catch {
      setError("The upload failed. Check your connection and try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div role="group" aria-labelledby={`${id}-title`} aria-busy={busy} className="mb-4 rounded-lg border border-ws-line bg-ws-side p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p id={`${id}-title`} className="text-[15px] font-semibold text-ws-ink">Add a document</p>
          <p className="mt-0.5 text-sm text-ws-muted">Upload a PDF up to 25 MB. A link goes where your cursor was. Save the entry to keep it; publish to share it with visitors. Add more documents with the Documents button.</p>
        </div>
        <button type="button" onClick={onClose} disabled={busy} className="inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 shrink-0 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-ink disabled:opacity-50">
          <X className="h-4 w-4" aria-hidden />
          <span className="sr-only">Close</span>
        </button>
      </div>
      <label htmlFor={`${id}-label`} className="mb-1 block text-sm font-medium text-ws-ink">Link text <span className="font-normal text-ws-muted">(optional)</span></label>
      <input id={`${id}-label`} value={label} onChange={(e) => setLabel(e.target.value)} disabled={busy} maxLength={200} placeholder="e.g. Download the event programme" className="mb-2 block h-9 pointer-coarse:h-11 w-full rounded-md border border-ws-line bg-ws-page px-2.5 text-[15px] outline-none focus:shadow-[0_0_0_3px_rgb(95_4_3/0.12)]" />
      <p className="mb-4 text-sm text-ws-muted">Leave empty to use the file name. To move it later, click in its link and use the toolbar&rsquo;s up or down arrow. Select the link and use Link to change or remove it.</p>
      <label className="inline-flex h-9 pointer-coarse:h-11 cursor-pointer items-center gap-1.5 rounded-md border border-ws-line bg-ws-page px-3 text-sm font-medium hover:bg-ws-hover has-[:focus-visible]:outline-2 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
        {busy ? <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> : <UploadSimple className="h-4 w-4" aria-hidden />}
        {busy ? "Uploading document…" : "Upload PDF"}
        <input type="file" accept="application/pdf,.pdf" disabled={busy} className="sr-only" onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ""
          if (file) void addDocument(file)
        }} />
      </label>
      {error && <p role="alert" className="mt-3 text-sm text-ws-danger">{error}</p>}
      <p className="sr-only" role="status">{busy ? "Uploading document. Keep this page open." : ""}</p>
    </div>
  )
}
