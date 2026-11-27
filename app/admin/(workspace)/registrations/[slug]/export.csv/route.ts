import { getStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"

/**
 * /admin/registrations/<slug>/export.csv: one event's registrations as a
 * spreadsheet (for sign-in sheets or name badges). Signed-in staff only.
 */

/** A CSV cell, safe from spreadsheet formulas typed into the form (=, +, -, @). */
function cell(v: unknown) {
  let s = v === null || v === undefined ? "" : String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const staff = await getStaff()
  if (!staff?.verified) return new Response("Sign in to the dashboard first.", { status: 401 })
  const { slug } = await params
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return new Response("Not found", { status: 404 })
  const supabase = await staffClient()
  const { data: ev } = await supabase.from("events").select("id, title").eq("slug", slug).maybeSingle()
  if (!ev) return new Response("Not found", { status: 404 })
  const { data, error } = await supabase
    .from("event_registrations")
    .select("reference, name, job_title, organisation, email, phone, attendees, member, needs, status, created_at")
    .eq("event_id", ev.id)
    .order("created_at", { ascending: true })
  if (error) return new Response("Could not load registrations.", { status: 500 })

  // ?per=person: one row per attendee (the sign-in sheet), with the booking's details beside each.
  if (new URL(req.url).searchParams.get("per") === "person") {
    const { data: people } = await supabase
      .from("event_registrations")
      .select("reference, organisation, email, phone, needs, status, event_attendees(position, name, job_title, email, is_booker)")
      .eq("event_id", ev.id)
      .order("created_at", { ascending: true })
    const head = ["Name", "Job title", "Organisation", "Attendee email", "Booked by", "Booker phone", "Reference", "Status", "Needs (booking)", "Signature"]
    const out = [head.map(cell).join(",")]
    for (const r of (people ?? []) as unknown as {
      reference: string; organisation: string; email: string; phone: string; needs: string | null; status: string
      event_attendees: { position: number; name: string; job_title: string | null; email: string | null; is_booker: boolean }[]
    }[]) {
      if (r.status === "cancelled") continue
      for (const a of [...r.event_attendees].sort((x, y) => x.position - y.position)) {
        out.push([a.name, a.job_title, r.organisation, a.email, r.email, r.phone, r.reference, r.status, r.needs, ""].map(cell).join(","))
      }
    }
    return new Response("\uFEFF" + out.join("\r\n") + "\r\n", {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="sign-in-sheet-${slug}.csv"`,
        "Cache-Control": "private, no-store",
      },
    })
  }

  const header = ["Reference", "Name", "Job title", "Organisation", "Email", "Phone", "People", "CEAZ member", "Dietary or access needs", "Status", "Registered"]
  const member = { yes: "Yes", no: "No", unsure: "Not sure" } as Record<string, string>
  const lines = [
    header.map(cell).join(","),
    ...(data ?? []).map((r) =>
      [
        r.reference,
        r.name,
        r.job_title,
        r.organisation,
        r.email,
        r.phone,
        r.attendees,
        member[r.member] ?? r.member,
        r.needs,
        r.status,
        new Date(r.created_at).toLocaleString("en-GB", { timeZone: "Africa/Harare" }),
      ]
        .map(cell)
        .join(","),
    ),
  ]
  // BOM so Excel opens accented names correctly.
  return new Response("﻿" + lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="registrations-${slug}.csv"`,
      "Cache-Control": "private, no-store",
    },
  })
}
