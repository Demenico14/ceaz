import Image from "next/image"
import Link from "next/link"
import { site, telHref } from "@/content/site"
import { photoPlaceholders } from "@/content/photo-placeholders"

const PHOTO = "/images/kitchen-team.jpg"

/**
 * The frame for every sign-in screen (sign in, forgotten password, two-step
 * code, choose a password). A warm welcome: on wide screens a photo of the
 * industry CEAZ serves sits beside the form; on phones it becomes a banner.
 * The form settles in gently; with "reduce motion" on, it simply appears.
 */
export function AuthCard({
  title,
  intro,
  children,
}: {
  title: string
  intro?: string
  children: React.ReactNode
}) {
  const preview = photoPlaceholders[PHOTO]
  return (
    <div className="min-h-dvh bg-ws-page lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* The welcome side: the people CEAZ works for, in the brand's maroon. */}
      <aside
        aria-label="Welcome"
        className="ws-auth-photo relative isolate flex h-52 items-end overflow-hidden sm:h-64 lg:sticky lg:top-0 lg:h-dvh"
        style={{ backgroundColor: preview?.color }}
      >
        <Image
          src={PHOTO}
          alt=""
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 52vw"
          className="ws-auth-drift -z-10 object-cover object-[50%_52%] lg:object-[50%_45%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(95_4_3/0)_0%,rgb(60_3_2/0.3)_45%,rgb(40_2_1/0.82)_100%)] lg:bg-[linear-gradient(180deg,rgb(95_4_3/0.08)_0%,rgb(60_3_2/0.4)_38%,rgb(40_2_1/0.86)_62%,rgb(30_2_1/0.94)_100%)]"
        />
        <div className="w-full px-6 pb-6 sm:px-10 sm:pb-9 lg:px-14 lg:pb-14">
          <Image
            src="/brand/ceaz-logo-white.png"
            alt={site.name}
            width={210}
            height={64}
            priority
            className="ws-auth-rise h-11 w-auto sm:h-14"
          />
          <p className="ws-auth-rise mt-4 hidden max-w-[34ch] text-[1.75rem] font-semibold leading-tight text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.35)] [animation-delay:120ms] lg:block">
            The employers&rsquo; voice in catering and hospitality.
          </p>
          <p className="ws-auth-rise mt-3 hidden max-w-[44ch] text-[15px] leading-relaxed text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.35)] [animation-delay:200ms] lg:block">
            Thank you for keeping members informed. Everything you publish here reaches hotels, restaurants and caterers
            across Zimbabwe.
          </p>
        </div>
      </aside>

      {/* The form side. */}
      <main id="main" className="flex min-h-[calc(100dvh-13rem)] flex-col px-6 py-10 sm:px-10 lg:min-h-dvh lg:px-16">
        <div className="m-auto w-full max-w-[400px]">
          <div className="ws-auth-rise hidden items-center gap-2.5 [animation-delay:60ms] lg:flex">
            <span className="ws-auth-mark grid h-10 w-10 place-items-center rounded-xl bg-ws-select">
              <Image src="/brand/ceaz-mark.png" alt="" width={30} height={30} className="rounded-lg" />
            </span>
            <span className="text-[15px] font-semibold text-ws-ink">CEAZ dashboard</span>
          </div>
          <h1 className="ws-auth-rise text-[2rem] lg:mt-8 font-bold leading-tight tracking-[-0.015em] text-ws-ink [animation-delay:120ms]">
            {title}
          </h1>
          {intro && (
            <p className="ws-auth-rise mt-2 text-[15px] leading-relaxed text-ws-muted [animation-delay:170ms]">{intro}</p>
          )}
          <div className="ws-auth-rise mt-7 [animation-delay:220ms]">{children}</div>
        </div>

        <footer className="ws-auth-rise mx-auto mt-12 w-full max-w-[400px] border-t border-ws-line pt-5 text-[13px] leading-relaxed text-ws-muted [animation-delay:300ms]">
          <p>
            Need a hand? Call{" "}
            <a href={telHref(site.phones[0])} className="font-medium text-ws-ink underline-offset-4 hover:underline">
              {site.phones[0]}
            </a>{" "}
            or email{" "}
            <a href={`mailto:${site.emails.general}`} className="font-medium text-ws-ink underline-offset-4 hover:underline">
              {site.emails.general}
            </a>
            .
          </p>
          <p className="mt-1">
            <Link href="/" className="underline-offset-4 hover:text-ws-ink hover:underline">
              Back to the website
            </Link>
          </p>
        </footer>
      </main>
    </div>
  )
}

export const authInput =
  "mt-1.5 block min-h-12 w-full rounded-lg border border-ws-line bg-ws-page px-3.5 text-[15px] shadow-[0_1px_1px_rgb(0_0_0/0.03)] transition-[border-color,box-shadow] duration-150 hover:border-ws-line-strong focus:border-primary focus:shadow-[0_0_0_4px_rgb(95_4_3/0.1)] aria-[invalid=true]:border-ws-danger"
