import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { WorkspaceHeader, buttonClass } from "@/components/admin/ui"
import { QuoteEditor } from "@/components/admin/leader-editor"
import { Plus } from "@/components/admin/icons"

export const metadata: Metadata = { title: "Leadership" }

const sections = [
  { key: "president", label: "President" },
  { key: "executive", label: "Executive" },
  { key: "secretariat", label: "Secretariat" },
] as const

export default async function LeadershipAdminPage() {
  await requireStaff()
  const supabase = await staffClient()
  const [{ data: people }, { data: quote }] = await Promise.all([
    supabase.from("leaders").select("id, section, name, role, organisation, photo_url, position").order("position"),
    supabase.from("settings").select("value").eq("key", "president_quote").maybeSingle(),
  ])
  const q = (quote?.value ?? { text: "", attribution: "" }) as { text: string; attribution: string }

  return (
    <>
      <WorkspaceHeader
        title="Leadership"
        description="The President, executive and secretariat on the Leadership page. Use only names, bios and photos CEAZ has approved."
      />
      {sections.map((s) => {
        const rows = (people ?? []).filter((p) => p.section === s.key)
        return (
          <section key={s.key} aria-labelledby={`sec-${s.key}`} className="mb-12">
            <div className="mb-2 flex items-center justify-between border-b border-ws-line pb-2">
              <h2 id={`sec-${s.key}`} className="text-lg font-semibold">
                {s.label}
              </h2>
              {(s.key !== "president" || rows.length === 0) && (
                <Link href={`/admin/leadership/new?section=${s.key}`} className={buttonClass("quiet", "text-ws-muted")}>
                  <Plus className="h-4 w-4" aria-hidden /> Add<span className="sr-only"> to {s.label.toLowerCase()}</span>
                </Link>
              )}
            </div>
            {rows.length === 0 ? (
              <p className="py-3 text-sm text-ws-muted">Nobody yet.</p>
            ) : (
              <ul className="divide-y divide-ws-line">
                {rows.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/leadership/${p.id}`} className="group -mx-2.5 flex min-h-14 items-center gap-3 rounded-md px-2.5 py-2 hover:bg-ws-hover">
                      {p.photo_url ? (
                        <Image src={p.photo_url} alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
                      ) : (
                        <span aria-hidden className="grid h-9 w-9 place-items-center rounded-full bg-ws-side text-xs font-semibold text-ws-muted">
                          {p.name.startsWith("[") ? "?" : p.name.split(" ").map((w: string) => w[0]).slice(0, 2).join("")}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-medium group-hover:underline group-hover:underline-offset-4">{p.name}</span>
                        <span className="block truncate text-[13px] text-ws-muted">
                          {p.role}
                          {p.organisation ? ` · ${p.organisation}` : ""}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      })}
      <QuoteEditor initial={q} />
    </>
  )
}
