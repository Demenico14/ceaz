import { terms } from "@/content/legal"
import { pageMetadata } from "@/lib/seo"
import { LegalPage } from "@/components/site/legal-page"

export const metadata = pageMetadata({
  title: "Terms of use",
  description: "Terms of use for the Catering Employers' Association of Zimbabwe website.",
  path: "/terms",
})

export default function TermsPage() {
  return <LegalPage doc={terms} />
}
