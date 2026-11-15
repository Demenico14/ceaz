import { getLegalPage } from "@/content/legal-pages"
import { pageMetadata } from "@/lib/seo"
import { LegalPage } from "@/components/site/legal-page"
import { CookieSettingsButton } from "@/components/site/cookie-banner"

export const metadata = pageMetadata({
  title: "Cookie notice",
  description: "The cookies the CEAZ website uses, what each one is for, and how to accept or reject optional cookies or change your choice at any time.",
  path: "/cookies",
})

export default async function CookiesPage() {
  return (
    <LegalPage doc={await getLegalPage("cookies")}>
      <CookieSettingsButton
        label="Change cookie settings"
        className="inline-flex min-h-12 items-center bg-primary px-8 text-[15px] font-semibold text-primary-foreground hover:bg-primary/90 hover:no-underline"
      />
    </LegalPage>
  )
}
