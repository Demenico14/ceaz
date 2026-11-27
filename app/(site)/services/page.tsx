import { services, servicesIntro } from "@/content/services"
import { photos } from "@/content/images"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { ServicesList } from "@/components/site/services-list"
import { CtaBand } from "@/components/site/cta-band"

export const metadata = pageMetadata({
  title: "Services for catering and hospitality employers",
  description:
    "Collective bargaining, labour-relations and disciplinary advice, guidance on compliance, policy advocacy and skills capacitation for catering and hospitality employers in Zimbabwe.",
  path: "/services",
})

export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Services"
        breadcrumbs={[{ label: "Services" }]}
        intro={<p>{servicesIntro}</p>}
        photo={photos.professionals}
      />
      <Section>
        <h2 className="sr-only">Our services</h2>
        <ServicesList services={services} detailed />
      </Section>
      <CtaBand
        title="Need help with a labour question?"
        body="Members can contact the CEAZ Labour Desk for guidance on the agreement and disputes."
        primary={{ label: "Ask the Labour Desk", href: "/contact" }}
        secondary={{ label: "Become a member", href: "/membership#apply" }}
        photo={photos.labourDeskManager}
      />
    </>
  )
}
