import type { Metadata } from "next"
import Link from "next/link"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { unsubscribeAction } from "@/app/actions/unsubscribe"
import { site } from "@/content/site"

export const metadata: Metadata = {
  title: "Unsubscribe",
  description: "Stop CEAZ news and wage alert emails.",
  robots: { index: false, follow: false },
}

type Props = { searchParams: Promise<{ t?: string; done?: string; error?: string }> }

/** From the link in every CEAZ news email: one button stops the emails. */
export default async function UnsubscribePage({ searchParams }: Props) {
  const { t = "", done, error } = await searchParams
  const valid = /^[0-9a-f]{48}$/.test(t)

  if (done) {
    return (
      <>
        <PageHero title="You’re unsubscribed" intro="You won’t get CEAZ news and wage alert emails any more." />
        <Section narrow>
          <p className="max-w-[60ch] text-lg leading-relaxed">
            Changed your mind? Tick &ldquo;Send me CEAZ news and wage alerts&rdquo; the next time you{" "}
            <Link href="/contact" className="text-primary underline underline-offset-4">
              contact us
            </Link>
            . You can still read all our news on the{" "}
            <Link href="/news" className="text-primary underline underline-offset-4">
              News page
            </Link>
            .
          </p>
        </Section>
      </>
    )
  }

  if (!valid || error === "link") {
    return (
      <>
        <PageHero title="This unsubscribe link doesn’t work" intro="It may have been copied only in part." />
        <Section narrow>
          <p className="max-w-[60ch] text-lg leading-relaxed">
            Use the Unsubscribe link at the bottom of any CEAZ news email, or email{" "}
            <a href={`mailto:${site.emails.general}?subject=Unsubscribe`} className="text-primary underline underline-offset-4">
              {site.emails.general}
            </a>{" "}
            and we&rsquo;ll take you off the list.
          </p>
        </Section>
      </>
    )
  }

  return (
    <>
      <PageHero title="Stop CEAZ news emails?" intro="You’ll no longer get our news and wage alert emails. Nothing else changes." />
      <Section narrow>
        {error === "busy" && (
          <p role="alert" className="mb-6 max-w-[60ch] font-medium text-destructive">
            Too many tries just now. Wait a few minutes, then press the button again.
          </p>
        )}
        <form action={unsubscribeAction}>
          <input type="hidden" name="t" value={t} />
          <button
            type="submit"
            className="inline-flex min-h-12 items-center rounded-lg bg-primary px-8 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Stop the emails
          </button>
        </form>
        <p className="mt-6 max-w-[60ch] text-muted-foreground">
          Not what you meant? Just close this page.
        </p>
      </Section>
    </>
  )
}
