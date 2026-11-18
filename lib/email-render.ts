/**
 * The website's email layout, and the cleaning applied to anything a visitor
 * typed before it goes into an email. Pure functions (no server or network),
 * so they're unit-tested in tests/email.test.mts. Sending is in lib/email.ts.
 */

export type EmailContent = {
  subject: string
  /** Short paragraphs of plain text. Each becomes a paragraph in the email. */
  paragraphs: string[]
  /** An optional button, e.g. "Open in the dashboard". Only https links (or http on localhost) are used. */
  button?: { label: string; href: string }
}

export type Brand = { shortName: string; slogan: string; name: string; domain: string }

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")

/**
 * For text a website visitor typed (a name, an organisation), before it goes
 * into an email CEAZ staff will read. It keeps the email from being turned
 * into a phishing message:
 *   - line breaks and control characters become spaces (no forged extra lines
 *     or headers);
 *   - web addresses are broken up so mail apps don't make them clickable;
 *   - it is cut to a sensible length.
 */
export function cleanVisitorText(input: string | null | undefined, max = 80): string {
  let s = String(input ?? "")
    .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, " ")
    // Invisible and direction-changing characters, used to disguise text.
    .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .trim()
  // "https://evil.example/x" → "https[:]//evil[.]example/x"; "www.evil.example" → "www[.]evil[.]example".
  s = s.replace(/\b(https?|ftp):\/\//gi, "$1[:]//")
  s = s.replace(/\b((?:[a-z0-9-]+\.)+[a-z]{2,})\b/gi, (host) => (host.includes(".") ? host.replace(/\./g, "[.]") : host))
  if (s.length > max) s = `${s.slice(0, max - 1).trimEnd()}…`
  return s
}

/** Only real web links in buttons: https, or http on this computer for local testing. */
export function safeHref(href: string): string | null {
  try {
    const url = new URL(href)
    if (url.protocol === "https:") return url.toString()
    if (url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1")) return url.toString()
  } catch {
    // not a URL
  }
  return null
}

/** A plain, branded email that reads well in Gmail, Outlook and on phones; HTML and plain-text versions. */
export function renderEmail({ subject, paragraphs, button }: EmailContent, brand: Brand) {
  const href = button ? safeHref(button.href) : null
  const body = paragraphs.map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.55;color:#231a19">${escapeHtml(p)}</p>`).join("")
  const cta =
    button && href
      ? `<p style="margin:20px 0 6px"><a href="${escapeHtml(href)}" style="display:inline-block;background:#5f0403;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:11px 18px;border-radius:6px">${escapeHtml(button.label)}</a></p>`
      : ""
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#f7f4f1;font-family:Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f4f1;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e7dfdc;border-radius:10px;overflow:hidden">
<tr><td style="background:#5f0403;padding:14px 22px;color:#ffffff;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase">${escapeHtml(brand.shortName)} · ${escapeHtml(brand.slogan)}</td></tr>
<tr><td style="padding:22px 22px 10px"><h1 style="margin:0 0 14px;font-size:19px;line-height:1.3;color:#231a19">${escapeHtml(subject)}</h1>${body}${cta}</td></tr>
<tr><td style="padding:12px 22px 18px;border-top:1px solid #e7dfdc;font-size:12px;color:#675a57">${escapeHtml(brand.name)} · ${escapeHtml(brand.domain)}<br>An automatic message from the website. Please don't reply to it.</td></tr>
</table></td></tr></table></body></html>`
  const text = [subject, "", ...paragraphs, ...(button && href ? ["", `${button.label}: ${href}`] : []), "", `${brand.name} · ${brand.domain}`].join("\n")
  return { html, text }
}
