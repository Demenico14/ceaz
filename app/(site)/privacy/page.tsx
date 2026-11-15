import { getLegalPage } from "@/content/legal-pages"
import { pageMetadata } from "@/lib/seo"
import { LegalPage } from "@/components/site/legal-page"

export const metadata = pageMetadata({
  title: "Privacy notice",
  description:
    "How CEAZ collects, uses and protects personal information under Zimbabwe's Cyber and Data Protection Act and SI 155 of 2024.",
  path: "/privacy",
})

export default async function PrivacyPage() {
  return <LegalPage doc={await getLegalPage("privacy")} />
}
