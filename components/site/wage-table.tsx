import Link from "next/link"
import { establishmentClasses, type WageSchedule } from "@/content/schema"
import { formatDate, formatMoney } from "@/lib/format"
import { cn } from "@/lib/utils"
import { Badge } from "./badge"

/**
 * Minimum wages by grade (rows) × establishment class (columns).
 * Every table shows its effective period and source instrument.
 */
export function WageTable({ schedule }: { schedule: WageSchedule }) {
  const superseded = schedule.status === "superseded"
  const period = schedule.effectiveTo
    ? `${formatDate(schedule.effectiveFrom)} to ${formatDate(schedule.effectiveTo)}`
    : `from ${formatDate(schedule.effectiveFrom)}`

  return (
    <div className={cn("overflow-hidden rounded-lg border bg-card", superseded ? "border-dashed border-muted-foreground/50" : "border-border")}>
      <div className="flex flex-col gap-3 border-b border-border p-6 lg:flex-row lg:items-start lg:justify-between lg:p-8">
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            {superseded ? <Badge tone="warning">Superseded: do not use</Badge> : <Badge tone="success">Current</Badge>}
            <Badge>{schedule.currency}</Badge>
          </div>
          <h3 className="font-semibold text-xl lg:text-2xl">{schedule.title}</h3>
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm lg:text-right">
          <dt className="text-muted-foreground">Effective</dt>
          <dd>{period}</dd>
          <dt className="text-muted-foreground">Source</dt>
          <dd>
            {schedule.sourceDocumentSlug ? (
              <Link
                href={`/labour-desk/cba-library/${schedule.sourceDocumentSlug}`}
                className="text-primary underline underline-offset-4"
              >
                {schedule.sourceInstrument}
              </Link>
            ) : (
              schedule.sourceInstrument
            )}
          </dd>
        </dl>
      </div>

      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${schedule.title} wage table`}>
        <table className="w-full min-w-[320px] max-w-3xl text-left text-sm">
          <caption className="sr-only">
            Monthly minimum wages in {schedule.currency} by grade and establishment class, {period}.
            {superseded ? " Superseded." : ""}
          </caption>
          <thead className="bg-muted">
            <tr>
              <th scope="col" className="sticky left-0 bg-muted px-3 py-3 font-medium sm:px-6 lg:px-8">
                Grade
              </th>
              {establishmentClasses.map((c) => (
                <th key={c} scope="col" className="px-3 py-3 text-right font-medium whitespace-nowrap sm:px-6">
                  Class {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {schedule.rows.map((r) => (
              <tr key={r.grade}>
                <th scope="row" className="sticky left-0 bg-card px-3 py-4 font-normal sm:px-6 lg:px-8">
                  {r.grade}
                  {r.examples && <span className="block text-sm text-muted-foreground">{r.examples}</span>}
                </th>
                {establishmentClasses.map((c) => (
                  <td
                    key={c}
                    className={cn(
                      "px-3 py-4 text-right whitespace-nowrap tabular-nums sm:px-6",
                      superseded && "text-muted-foreground line-through decoration-1",
                    )}
                  >
                    {r.rates[c] === null ? "—" : formatMoney(r.rates[c] as number, schedule.currency)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(schedule.allowances.length > 0 || schedule.paymentNote || schedule.notes) && (
        <div className="space-y-4 border-t border-border p-6 text-sm lg:p-8">
          {schedule.allowances.length > 0 && (
            <div>
              <h4 className="mb-2 text-base font-semibold">Allowances</h4>
              <ul className="space-y-1">
                {schedule.allowances.map((a) => (
                  <li key={a.name}>
                    {a.name}: <span className="tabular-nums">{formatMoney(a.amount, schedule.currency)}</span> {a.unit}
                    {a.note && <span className="text-muted-foreground"> ({a.note})</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {schedule.paymentNote && <p>{schedule.paymentNote}</p>}
          {schedule.notes?.map((n) => (
            <p key={n} className="text-muted-foreground">
              {n}
            </p>
          ))}
          {schedule.verifiedBy && (
            <p className="text-muted-foreground">Checked against the source by {schedule.verifiedBy}.</p>
          )}
        </div>
      )}
    </div>
  )
}
