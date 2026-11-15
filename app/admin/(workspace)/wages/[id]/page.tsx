import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { WageEditor, type ScheduleDraft } from "@/components/admin/wage-editor"

export const metadata: Metadata = { title: "Wage schedule" }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function WageSchedulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const staff = await requireStaff()
  const supabase = await staffClient()
  const { data: docs } = await supabase.from("documents").select("slug, title, si_number").order("sort_date", { ascending: false })
  const documents = (docs ?? []).map((d) => ({ value: d.slug, label: d.si_number ? `${d.si_number}: ${d.title}` : d.title }))

  if (id === "new") {
    const blank: ScheduleDraft = {
      code: "",
      title: "",
      status: "draft",
      effective_from: "",
      effective_to: "",
      source_instrument: "",
      source_document_slug: "",
      currency: "USD",
      payment_note: "",
      rows: [{ grade: "Grade 1", examples: "", rates: { "1A": "", "1": "", "2": "" } }],
      allowances: [],
      notes: [],
      verified_by: "",
    }
    return <WageEditor id={null} initial={blank} isAdmin={staff.role === "admin"} documents={documents} />
  }
  if (!UUID.test(id)) notFound()
  const { data } = await supabase.from("wage_schedules").select("*").eq("id", id).maybeSingle()
  if (!data) notFound()
  const draft: ScheduleDraft = {
    code: data.code,
    title: data.title,
    status: data.status,
    effective_from: data.effective_from ?? "",
    effective_to: data.effective_to ?? "",
    source_instrument: data.source_instrument ?? "",
    source_document_slug: data.source_document_slug ?? "",
    currency: data.currency,
    payment_note: data.payment_note ?? "",
    rows: ((data.rows ?? []) as { grade: string; examples?: string; rates: Record<string, number | null> }[]).map((r) => ({
      grade: r.grade,
      examples: r.examples ?? "",
      rates: { "1A": r.rates?.["1A"]?.toString() ?? "", "1": r.rates?.["1"]?.toString() ?? "", "2": r.rates?.["2"]?.toString() ?? "" },
    })),
    allowances: ((data.allowances ?? []) as { name: string; amount: number; unit: string; note?: string }[]).map((a) => ({
      name: a.name,
      amount: String(a.amount),
      unit: a.unit,
      note: a.note ?? "",
    })),
    notes: data.notes ?? [],
    verified_by: data.verified_by ?? "",
  }
  return <WageEditor id={id} initial={draft} isAdmin={staff.role === "admin"} documents={documents} />
}
