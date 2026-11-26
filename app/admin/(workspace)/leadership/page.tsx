import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { WorkspaceHeader } from "@/components/admin/ui"
import { QuoteEditor } from "@/components/admin/leader-editor"
import { AddSection, PersonMenu, SectionHeader } from "@/components/admin/leadership-sections"
import { LinkSimple } from "@/components/admin/icons"

export const metadata: Metadata = { title: "Leadership" }

export default async function LeadershipAdminPage() {
  const staff = await requireStaff()
  const supabase = await staffClient()
  const [{ data: people }, { data: quote }, { data: sectionRows }] = await Promise.all([
    // "*" so person_id (linked entries) comes back once migration 029 has run, and nothing breaks before.
    supabase.from("leaders").select("*").order("position").order("name"),
    supabase.from("settings").select("value").eq("key", "president_quote").maybeSingle(),
    supabase.from("leadership_sections").select("key, title, position").order("position").order("key"),
  ])
  // President first, always; the rest in the order staff set.
  const sections = [...(sectionRows ?? [])].sort((a, b) => Number(b.key === "president") - Number(a.key === "president"))
  const movable = sections.filter((s) => s.key !== "president")
  // How many entries each linked person has, for the "linked" marker on each row.
  const linkedCount = new Map<string, number>()
  for (const p of people ?? []) if (p.person_id) linkedCount.set(p.person_id, (linkedCount.get(p.person_id) ?? 0) + 1)
  const q = (quote?.value ?? { text: "", attribution: "" }) as { text: string; attribution: string }

  return (
    <>
      <WorkspaceHeader
        title="Leadership"
        description="The sections and people on the website's Leadership page. Click a heading to rename it; use ⋯ to move or delete a section. Use only names, bios and photos CEAZ has approved."
      />
      {sections.map((s) => {
        const rows = (people ?? []).filter((p) => p.section === s.key)
        const i = movable.findIndex((m) => m.key === s.key)
        return (
          <section key={s.key} aria-labelledby={`sec-${s.key}`} className="mb-12">
            <SectionHeader
              sectionKey={s.key}
              title={s.title}
              people={rows.length}
              first={i <= 0}
              last={i === movable.length - 1}
              isAdmin={staff.isAdmin}
              canAdd={s.key !== "president" || rows.length === 0}
            />
            {rows.length === 0 ? (
              <p className="py-3 text-sm text-ws-muted">
                Nobody yet.{s.key !== "president" && " The section shows on the website once it has someone."}
              </p>
            ) : (
              <ul className="divide-y divide-ws-line">
                {rows.map((p, pi) => (
                  <li key={p.id} className="flex items-center gap-1">
                    <Link href={`/admin/leadership/${p.id}`} className="group -mx-2.5 flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-md px-2.5 py-2 hover:bg-ws-hover">
                      {p.photo_url ? (
                        <Image src={p.photo_url} alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
                      ) : (
                        <span aria-hidden className="grid h-9 w-9 place-items-center rounded-full bg-ws-side text-xs font-semibold text-ws-muted">
                          {p.name.startsWith("[") ? "?" : p.name.split(" ").map((w: string) => w[0]).slice(0, 2).join("")}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-[15px] font-medium group-hover:underline group-hover:underline-offset-4">{p.name}</span>
                          {p.person_id && (linkedCount.get(p.person_id) ?? 0) > 1 && (
                            <span className="inline-flex shrink-0 items-center gap-1 text-[12px] text-ws-muted" title="Linked: name, organisation and photo are shared with this person's other entries">
                              <LinkSimple className="h-3.5 w-3.5" aria-hidden />
                              {(linkedCount.get(p.person_id) ?? 0) - 1} more
                              <span className="sr-only"> linked {(linkedCount.get(p.person_id) ?? 0) - 1 === 1 ? "entry" : "entries"}</span>
                            </span>
                          )}
                        </span>
                        <span className="block truncate text-[13px] text-ws-muted">
                          {p.role}
                          {p.organisation ? ` · ${p.organisation}` : ""}
                        </span>
                      </span>
                    </Link>
                    <PersonMenu id={p.id} name={p.name} first={pi === 0} last={pi === rows.length - 1} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      })}
      <AddSection />
      <QuoteEditor initial={q} canEdit={staff.isAdmin} />
    </>
  )
}
