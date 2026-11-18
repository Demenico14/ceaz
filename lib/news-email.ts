import { escapeHtml as e, safeHref } from "./email-render.ts"

/**
 * The news alert email: one lead story, then up to four "Also from CEAZ"
 * items. Laid out like a news organisation's alert (masthead, big photo,
 * headline, section and date, standfirst, one clear button, more stories),
 * in CEAZ's own colours. Pure function, tested in tests/news-email.test.mts.
 *
 * Built with tables and inline styles so it holds together in Gmail,
 * Outlook and phone mail apps. Every link must be https; anything else is
 * dropped. Every email carries an unsubscribe link.
 */

export type NewsEmailStory = {
  title: string
  /** One or two sentences: the story's summary. */
  summary: string
  /** e.g. "Wages and CBAs" */
  section: string
  /** e.g. "18 November 2026" */
  date: string
  url: string
  /**
   * Optional photo (https), shown full width. Use a LANDSCAPE photo at least
   * 1200px wide: email apps can't crop, so a portrait photo fills the screen.
   */
  imageUrl?: string | null
  imageAlt?: string
}

export type NewsEmail = {
  lead: NewsEmailStory
  more?: Omit<NewsEmailStory, "imageUrl" | "imageAlt">[]
  /** The site's address, for the logo and the "More news" link, e.g. https://ceaz.co.zw */
  siteUrl: string
  /** Personal one-click unsubscribe link (required). */
  unsubscribeUrl: string
  /** For the footer, e.g. "Paternoster Court, Office 1, 157 Josiah Chinamano Avenue, Harare" */
  address: string
  /** Shown in the masthead, e.g. "Wednesday 18 November 2026" */
  issueDate: string
}

const C = {
  brand: "#5f0403",
  deep: "#3e0302",
  page: "#f7f4f1",
  card: "#ffffff",
  ink: "#231a19",
  muted: "#675a57",
  line: "#e7dfdc",
  tint: "#f4eae8",
  onBrand: "#f0dcd9",
}
const FONT = "Figtree,'Segoe UI',Helvetica,Arial,sans-serif"

export function renderNewsEmail(n: NewsEmail): { subject: string; preheader: string; html: string; text: string } {
  const site = (safeHref(n.siteUrl) ?? "https://ceaz.co.zw").replace(/\/$/, "")
  const unsubscribe = safeHref(n.unsubscribeUrl)
  if (!unsubscribe) throw new Error("A news email needs an https unsubscribe link.")
  const leadUrl = safeHref(n.lead.url) ?? `${site}/news`
  const image = n.lead.imageUrl ? safeHref(n.lead.imageUrl) : null
  const more = (n.more ?? []).slice(0, 4).filter((m) => safeHref(m.url))
  const subject = n.lead.title
  const preheader = n.lead.summary

  const masthead = `
<tr><td style="background:${C.deep};padding:0">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
    <td style="padding:16px 24px" valign="middle">
      <a href="${e(site)}" style="text-decoration:none"><img src="${e(site)}/brand/ceaz-logo-white.png" width="112" height="34" alt="CEAZ" style="display:block;border:0;height:auto;max-width:112px;color:#ffffff;font-family:${FONT};font-size:20px;font-weight:700" /></a>
    </td>
    <td align="right" valign="middle" style="padding:16px 24px;font-family:${FONT};color:${C.onBrand};font-size:13px;line-height:1.3">
      <span style="color:#ffffff;font-weight:700;font-size:15px">News</span><br />${e(n.issueDate)}
    </td>
  </tr></table>
</td></tr>
<tr><td style="background:${C.brand};height:4px;line-height:4px;font-size:0">&nbsp;</td></tr>`

  const photo = image
    ? `
<tr><td style="background:${C.card};padding:0">
  <a href="${e(leadUrl)}"><img src="${e(image)}" width="600" alt="${e(n.lead.imageAlt ?? "")}" style="display:block;width:100%;max-width:600px;height:auto;border:0" /></a>
</td></tr>`
    : ""

  const lead = `
<tr><td style="background:${C.card};padding:${image ? "22px" : "30px"} 28px 30px;font-family:${FONT};color:${C.ink}">
  <h1 style="margin:0 0 10px;font-size:28px;line-height:1.18;font-weight:800;letter-spacing:-0.01em;color:${C.ink}">
    <a href="${e(leadUrl)}" style="color:${C.ink};text-decoration:none">${e(n.lead.title)}</a>
  </h1>
  <p style="margin:0 0 16px;font-size:13px;line-height:1.4;color:${C.muted}">
    <strong style="color:${C.brand};font-weight:700">${e(n.lead.section)}</strong>&nbsp;&nbsp;&middot;&nbsp;&nbsp;${e(n.lead.date)}
  </p>
  <p style="margin:0 0 24px;font-size:17px;line-height:1.6;color:${C.ink}">${e(n.lead.summary)}</p>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td bgcolor="${C.brand}" style="border-radius:8px">
      <a href="${e(leadUrl)}" style="display:inline-block;padding:13px 24px;font-family:${FONT};font-size:16px;font-weight:700;line-height:1;color:#ffffff;text-decoration:none;border-radius:8px">Read the full story</a>
    </td>
  </tr></table>
</td></tr>`

  const moreRows = more
    .map(
      (m, i) => `
  <tr><td style="padding:${i === 0 ? "4px" : "18px"} 0 18px;${i < more.length - 1 ? `border-bottom:1px solid ${C.line};` : ""}font-family:${FONT}">
    <a href="${e(safeHref(m.url)!)}" style="font-size:17px;line-height:1.35;font-weight:700;color:${C.ink};text-decoration:none">${e(m.title)}</a>
    <p style="margin:6px 0 0;font-size:14px;line-height:1.55;color:${C.ink}">${e(m.summary)}</p>
    <p style="margin:6px 0 0;font-size:12px;line-height:1.4;color:${C.muted}"><strong style="color:${C.brand};font-weight:700">${e(m.section)}</strong>&nbsp;&nbsp;&middot;&nbsp;&nbsp;${e(m.date)}</p>
  </td></tr>`,
    )
    .join("")

  const moreBlock = more.length
    ? `
<tr><td style="background:${C.card};padding:0 28px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr><td style="border-top:3px solid ${C.ink};padding:14px 0 6px;font-family:${FONT};font-size:18px;line-height:1.3;font-weight:800;color:${C.ink}">Also from CEAZ</td></tr>${moreRows}
  </table>
</td></tr>`
    : ""

  const allNews = `
<tr><td style="background:${C.tint};padding:18px 28px;font-family:${FONT};font-size:15px;line-height:1.5;color:${C.ink}">
  Wages, circulars and events, all in one place: <a href="${e(site)}/news" style="color:${C.brand};font-weight:700">see all CEAZ news</a>
</td></tr>`

  const footer = `
<tr><td style="padding:22px 28px 30px;font-family:${FONT};font-size:12px;line-height:1.6;color:${C.muted}">
  You&rsquo;re getting this because you asked for CEAZ news and wage alerts on our website.
  <a href="${e(unsubscribe)}" style="color:${C.muted};text-decoration:underline">Unsubscribe</a> at any time, with one click.<br /><br />
  Catering Employers&rsquo; Association of Zimbabwe<br />${e(n.address)}
</td></tr>`

  const html = `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="color-scheme" content="light" /><title>${e(subject)}</title></head>
<body style="margin:0;padding:0;background:${C.page};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page}">${e(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">${masthead}${photo}${lead}${moreBlock}${allNews}${footer}
</table></td></tr></table></body></html>`

  const text = [
    `CEAZ News · ${n.issueDate}`,
    "",
    n.lead.title.toUpperCase(),
    `${n.lead.section} · ${n.lead.date}`,
    "",
    n.lead.summary,
    "",
    `Read the full story: ${leadUrl}`,
    ...(more.length ? ["", "ALSO FROM CEAZ", ...more.flatMap((m) => ["", m.title, m.summary, safeHref(m.url)!])] : []),
    "",
    `All CEAZ news: ${site}/news`,
    "",
    "You're getting this because you asked for CEAZ news and wage alerts on our website.",
    `Unsubscribe: ${unsubscribe}`,
    "",
    "Catering Employers' Association of Zimbabwe",
    n.address,
  ].join("\n")

  return { subject, preheader, html, text }
}
