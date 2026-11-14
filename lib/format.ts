/** Formatting helpers (UK English, no extra libraries). */

export function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00Z")
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d)
}

export function formatMoney(amount: number, currency: "USD" | "ZiG" = "USD"): string {
  const formatted = amount.toLocaleString("en-GB", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })
  return currency === "USD" ? `US$${formatted}` : `ZiG ${formatted}`
}
