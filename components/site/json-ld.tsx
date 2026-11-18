import { site } from "@/content/site"
import { getContact } from "@/content/site-settings"

const base = site.url.replace(/\/$/, "")

/** Inline a schema.org object. JSON.stringify output with "<" escaped is safe to inline. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  )
}

/**
 * Site-wide structured data: the organisation (with its logo) and the website,
 * including a search action that points at the CBA library's search (?q=).
 * Only confirmed details are included.
 */
export async function OrganizationJsonLd() {
  const contact = await getContact()
  const organisation = {
    "@type": "Organization",
    "@id": `${base}/#organization`,
    name: site.name,
    alternateName: site.shortName,
    url: base,
    logo: { "@type": "ImageObject", url: `${base}/brand/icon-512.png`, width: 512, height: 512 },
    email: contact.emails.general,
    description: site.description,
    slogan: site.slogan,
    areaServed: { "@type": "Country", name: "Zimbabwe" },
    // What CEAZ is an authority on: helps search and AI answer engines match questions to it.
    knowsAbout: [
      "Catering industry collective bargaining agreement (Zimbabwe)",
      "Catering industry minimum wages in Zimbabwe",
      "National Employment Council for the Catering Industry (NEC Catering)",
      "Conditions of employment in Zimbabwe's hospitality industry",
      "Hotel, restaurant and catering employers in Zimbabwe",
    ],
    ...(contact.phones[0] && !contact.phones[0].startsWith("[") ? { telephone: contact.phones[0] } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.address.lines.filter((l) => !l.startsWith("[")).join(", "),
      addressLocality: contact.address.city,
      addressCountry: "ZW",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "general enquiries",
        email: contact.emails.general,
        ...(contact.phones[0] && !contact.phones[0].startsWith("[") ? { telephone: contact.phones[0] } : {}),
        hoursAvailable: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: contact.openingHours.days,
          opens: contact.openingHours.opens,
          closes: contact.openingHours.closes,
        },
      },
      { "@type": "ContactPoint", contactType: "membership and fees", email: contact.emails.accounts },
    ],
    ...(site.social.facebook ? { sameAs: [site.social.facebook] } : {}),
  }
  const website = {
    "@type": "WebSite",
    "@id": `${base}/#website`,
    name: site.name,
    url: base,
    inLanguage: "en-GB",
    publisher: { "@id": `${base}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${base}/labour-desk/cba-library?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  }
  return <JsonLd data={{ "@context": "https://schema.org", "@graph": [organisation, website] }} />
}

/** Breadcrumb trail for search results. `items` excludes Home (added here). */
export function BreadcrumbJsonLd({
  items,
  currentPath,
}: {
  items: { label: string; href?: string }[]
  currentPath?: string
}) {
  const list = [{ label: "Home", href: "/" }, ...items]
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: list.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.label,
          ...(c.href || (i === list.length - 1 && currentPath) ? { item: `${base}${c.href ?? currentPath}` } : {}),
        })),
      }}
    />
  )
}
