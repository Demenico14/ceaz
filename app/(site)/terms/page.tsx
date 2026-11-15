import { getLegalPage } from "@/content/legal-pages"
import { pageMetadata } from "@/lib/seo"
import { LegalPage } from "@/components/site/legal-page"

export const metadata = pageMetadata({
  title: "Terms of Use",
  description: "Terms of Use for the CEAZ website: information only, limitation of liability, intellectual property, acceptable use, membership applications and governing law.",
  path: "/terms",
})

export default async function TermsPage() {
  return <LegalPage doc={await getLegalPage("terms")} />
}
