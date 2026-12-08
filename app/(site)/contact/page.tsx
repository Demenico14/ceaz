import { photos } from "@/content/images"
import { Clock, Mail, MapPin, Phone } from "@/components/site/icons"
import { necCatering, telHref } from "@/content/site"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section, SectionHeading } from "@/components/site/section"
import { ContactForm } from "@/components/forms/contact-form"
import { MapEmbed } from "@/components/site/map-embed"
import { FacebookLink } from "@/components/site/facebook-link"
import { Text } from "@/components/site/text"
import { getContact } from "@/content/site-settings"

export const metadata = pageMetadata({
  title: "Contact CEAZ: email, phone and office",
  description:
    "Contact the Catering Employers' Association of Zimbabwe by email or phone. NEC Catering contact details are listed separately.",
  path: "/contact",
})

export default async function ContactPage() {
  const contact = await getContact()
  return (
    <>
      <PageHero
        title="Contact CEAZ"
        photo={photos.cafeOwner}
        breadcrumbs={[{ label: "Contact" }]}
        intro={<p>Questions about membership, the agreement or an event? We are here to help.</p>}
      />

      <Section>
        <div className="grid gap-16 lg:grid-cols-[1fr_400px] lg:gap-20">
          <div>
            <SectionHeading title="Write to us" className="lg:mb-10" />
            <ContactForm />
          </div>

          <aside className="space-y-10" aria-label="CEAZ contact details">
            <div>
              <h2 className="mb-6 text-xl font-semibold">CEAZ contacts</h2>
              <ul className="space-y-5">
                <li className="flex gap-4">
                  <Mail aria-hidden className="mt-3 h-5 w-5 shrink-0 text-muted-foreground" />
                  <div>
                    <a
                      href={`mailto:${contact.emails.general}`}
                      className="inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:no-underline"
                    >
                      {contact.emails.general}
                    </a>
                    <p className="-mt-1 text-sm text-muted-foreground">
                      {contact.emails.accounts === contact.emails.general ? "All enquiries, including membership and fees" : "General enquiries"}
                    </p>
                  </div>
                </li>
                {contact.emails.accounts !== contact.emails.general && (
                <li className="flex gap-4">
                  <Mail aria-hidden className="mt-3 h-5 w-5 shrink-0 text-muted-foreground" />
                  <div>
                    <a
                      href={`mailto:${contact.emails.accounts}`}
                      className="inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:no-underline"
                    >
                      {contact.emails.accounts}
                    </a>
                    <p className="-mt-1 text-sm text-muted-foreground">Membership and fees</p>
                  </div>
                </li>
                )}
                {contact.phones.map((p) => (
                  <li key={p} className="flex gap-4">
                    <Phone
                      aria-hidden
                      className={`${p.startsWith("[") ? "mt-1" : "mt-3"} h-5 w-5 shrink-0 text-muted-foreground`}
                    />
                    {p.startsWith("[") ? (
                      <Text value={p} />
                    ) : (
                      <a
                        href={telHref(p)}
                        className="inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:no-underline"
                      >
                        {p}
                      </a>
                    )}
                  </li>
                ))}
                <li className="flex gap-4">
                  <MapPin aria-hidden className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" />
                  <address className="not-italic">
                    {contact.address.lines.map((l) => (
                      <span key={l} className="block">
                        <Text value={l} />
                      </span>
                    ))}
                    <span className="block">
                      {contact.address.city}, {contact.address.country}
                    </span>
                  </address>
                </li>
                <li className="flex gap-4">
                  <Clock aria-hidden className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" />
                  <Text value={contact.officeHours} />
                </li>
              </ul>
              <div className="mt-8">
                <FacebookLink withLabel className="-ml-2" />
              </div>
            </div>

            {contact.mapEmbedUrl ? (
              <MapEmbed
                src={contact.mapEmbedUrl}
                address={[...contact.address.lines, contact.address.city].join(", ")}
                className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-border bg-muted"
              />
            ) : (
              <div className="grid aspect-[4/3] w-full place-items-center rounded-lg border border-border bg-muted p-6 text-center text-sm">
                <Text value="[CEAZ to supply: office location for the map]" />
              </div>
            )}

            <div className="rounded-lg border border-border bg-card p-6">
              <h2 className="mb-1 font-semibold text-xl">{necCatering.shortName} contacts</h2>
              <p className="mb-5 text-sm text-muted-foreground">
                The NEC is a separate body. Contact it directly for registration, cases, levies and official circulars.
              </p>
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  {necCatering.address}
                </li>
                <li className="flex gap-3">
                  <Phone aria-hidden className="mt-3.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="flex flex-wrap gap-x-4">
                    {necCatering.phones.map((n) => (
                      <a key={n} href={telHref(n)} className="inline-flex min-h-11 items-center underline underline-offset-4">
                        {n}
                      </a>
                    ))}
                  </span>
                </li>
                <li className="flex gap-3">
                  <Mail aria-hidden className="mt-3.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <a
                    href={`mailto:${necCatering.email}`}
                    className="inline-flex min-h-11 items-center underline underline-offset-4"
                  >
                    {necCatering.email}
                  </a>
                </li>
              </ul>
              <a
                href={necCatering.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-11 items-center text-[15px] font-semibold underline underline-offset-4"
              >
                neccatering.co.zw<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </aside>
        </div>
      </Section>
    </>
  )
}
