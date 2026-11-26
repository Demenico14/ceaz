import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  ChevronRight,
} from "@/components/site/icons";
import { getEvent, getEvents, registrationModeOf, todayInHarare } from "@/content/events";
import { registrationState } from "@/lib/adapters/registration";
import { RegistrationForm } from "@/components/forms/registration-form";
import { site } from "@/content/site";
import { isPlaceholder } from "@/content/placeholder";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/site/json-ld";
import {
  EventDateTile,
  EventFacts,
  EventKicker,
  EventVisual,
  registerLink,
} from "@/components/site/event-advert";
import { Section } from "@/components/site/section";
import { Markdown } from "@/components/site/markdown";
import { Notice } from "@/components/site/notice";
import { Text } from "@/components/site/text";
import { ButtonLink } from "@/components/site/button-link";
import { JsonLd } from "@/components/site/json-ld";
import { getContact } from "@/content/site-settings";

type Props = { params: Promise<{ slug: string }> };

// New entries published from the dashboard render on first visit, then stay cached.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getEvents()).map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = await getEvent(slug);
  if (!item) return {};
  const meta = pageMetadata({
    title: item.title,
    description: item.excerpt,
    path: `/events/${item.slug}`,
    image: item.image
      ? { url: item.image, alt: item.imageCaption ?? item.title }
      : undefined,
  });
  return item.isSample
    ? { ...meta, robots: { index: false, follow: true } }
    : meta;
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const item = await getEvent(slug);
  if (!item) notFound();
  const contact = await getContact();
  const dateText = item.date
    ? formatDate(item.date)
    : (item.dateLabel ?? "Date to be confirmed");
  const showEventSchema =
    !item.isSample && item.date && !isPlaceholder(item.location);
  const today = todayInHarare();
  const isPast = Boolean(item.date && item.date < today);
  const cta = registerLink(item, contact.emails.general);
  const mode = registrationModeOf(item);
  // The website form: is it open, closed or full (and how many places are left)?
  const reg = mode === "form" && !isPast ? await registrationState(item, today) : null;
  const waitlist = `mailto:${contact.emails.general}?subject=${encodeURIComponent(`Waiting list: ${item.title}`)}`;
  // What the main buttons say and do. "No registration needed" events have none.
  const showCta = !isPast && mode !== "none" && !(reg && (reg.state === "full" || reg.state === "closed"));
  const crumbs = [{ label: "Events", href: "/events" }, { label: item.title }];
  return (
    <>
      {showEventSchema && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Event",
            name: item.title,
            description: item.excerpt,
            startDate: item.date,
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode:
              "https://schema.org/OfflineEventAttendanceMode",
            location: {
              "@type": "Place",
              name: item.location,
              address: { "@type": "PostalAddress", addressCountry: "ZW" },
            },
            organizer: {
              "@type": "Organization",
              name: site.name,
              url: site.url,
            },
            ...(item.image
              ? { image: [new URL(item.image, site.url).toString()] }
              : {}),
          }}
        />
      )}
      <BreadcrumbJsonLd items={crumbs} />
      <section className="inverse bg-inverse px-6 pt-28 pb-14 text-inverse-foreground lg:px-8 lg:pt-36 lg:pb-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-16">
          <div>
            <nav aria-label="Breadcrumb" className="mb-5">
              <ol className="flex flex-wrap items-center gap-1 text-sm text-inverse-muted">
                <li>
                  <Link
                    href="/"
                    className="inline-flex min-h-11 items-center hover:text-white hover:underline"
                  >
                    Home
                  </Link>
                </li>
                <li className="flex items-center gap-1">
                  <ChevronRight aria-hidden className="h-3.5 w-3.5" />
                  <Link
                    href="/events"
                    className="inline-flex min-h-11 items-center hover:text-white hover:underline"
                  >
                    Events and training
                  </Link>
                </li>
              </ol>
            </nav>
            <EventKicker item={item} light className="mb-4" />
            <h1 className="text-[2.25rem] leading-[1.06] tracking-[-0.03em] text-balance text-white md:text-5xl lg:text-[3.5rem]">
              {item.title}
            </h1>
            <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-inverse-muted lg:text-xl">
              {item.excerpt}
            </p>
            <EventFacts item={item} light className="mt-7" />
            <div className="mt-8 flex flex-wrap gap-3">
              {isPast ? (
                <p className="inline-flex min-h-12 items-center rounded-md border border-white/30 px-5 text-[15px] font-semibold">
                  This event has taken place
                </p>
              ) : showCta ? (
                <ButtonLink
                  href={cta.href}
                  variant="light"
                  external={cta.external}
                >
                  {cta.label}
                </ButtonLink>
              ) : (
                <p className="inline-flex min-h-12 items-center rounded-md border border-white/30 px-5 text-[15px] font-semibold">
                  {mode === "none"
                    ? "No registration needed"
                    : reg?.state === "full"
                      ? "This event is full"
                      : "Registration has closed"}
                </p>
              )}
            </div>
          </div>
          <figure>
            <div className="relative overflow-hidden rounded-xl shadow-raised ring-1 ring-white/15">
              <EventVisual
                item={item}
                priority
                alt={item.imageCaption ?? ""}
                className="aspect-[4/3] w-full"
                sizes="(max-width: 1024px) 100vw, 600px"
              />
              <EventDateTile item={item} className="absolute top-5 right-5" />
            </div>
            {item.image && (item.imageCaption || item.imageCredit) && (
              <figcaption className="mt-3 text-sm leading-relaxed text-inverse-muted">
                {item.imageCaption}
                {item.imageCaption &&
                  item.imageCredit &&
                  (/[.!?]$/.test(item.imageCaption) ? " " : ". ")}
                {item.imageCredit && <span>Photo: {item.imageCredit}</span>}
              </figcaption>
            )}
          </figure>
        </div>
      </section>
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-20">
          <div>
            {item.isSample && (
              <Notice kind="draft" title="Sample entry" className="mb-10">
                <p>
                  This event shows the layout. Replace it with confirmed details
                  before launch.
                </p>
              </Notice>
            )}
            <h2 className="mb-6 text-2xl">
              About this {item.type === "Training" ? "course" : "event"}
            </h2>
            <Markdown>{item.body}</Markdown>
          </div>
          <aside
            aria-label="Event details"
            className="h-fit rounded-lg border border-border bg-card p-6 lg:sticky lg:top-28"
          >
            <dl className="divide-y divide-border">
              <div className="py-3">
                <dt className="mb-1 text-sm text-muted-foreground">Date</dt>
                <dd>
                  {isPlaceholder(dateText) ? (
                    <Text value={dateText} />
                  ) : (
                    dateText
                  )}
                </dd>
              </div>
              {item.time && (
                <div className="py-3">
                  <dt className="mb-1 text-sm text-muted-foreground">Time</dt>
                  <dd>{item.time}</dd>
                </div>
              )}
              <div className="py-3">
                <dt className="mb-1 text-sm text-muted-foreground">Where</dt>
                <dd>
                  <Text value={item.location} />
                </dd>
              </div>
            </dl>
            {!isPast && (
              <div className="mt-6">
                {showCta && (
                  <ButtonLink
                    href={cta.href}
                    external={cta.external}
                    className="w-full"
                  >
                    {cta.label}
                  </ButtonLink>
                )}
                {item.date && (
                  <a
                    href={`/events/${item.slug}/calendar.ics`}
                    className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-primary/40 px-5 text-[15px] font-semibold text-primary hover:border-primary hover:bg-tint"
                  >
                    <CalendarCheck aria-hidden className="h-5 w-5" />
                    Add to calendar
                  </a>
                )}
              </div>
            )}
          </aside>
        </div>
        {reg && (
          <section
            id="register"
            aria-labelledby="register-title"
            className="-mx-2 mt-16 scroll-mt-28 rounded-3xl border border-border bg-card p-4 sm:mx-0 sm:p-10 lg:mt-20"
          >
            <div className="max-w-3xl">
              <h2 id="register-title" className="text-3xl tracking-[-0.02em]">
                {reg.state === "full" ? "This event is full" : reg.state === "closed" ? "Registration has closed" : "Register"}
              </h2>
              {reg.state === "open" && (
                <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">
                  Book your place{reg.placesLeft !== null ? ` (${reg.placesLeft} ${reg.placesLeft === 1 ? "place" : "places"} left)` : ""}. You can register up to 10 people from your organisation on one form.
                  {item.registrationCloses && ` Registration closes on ${formatDate(item.registrationCloses)}.`}
                </p>
              )}
              {reg.state === "full" && (
                <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">
                  All places are taken.{" "}
                  <a href={waitlist} className="font-medium text-primary underline underline-offset-4">
                    Email us to join the waiting list
                  </a>
                  .
                </p>
              )}
              {reg.state === "closed" && (
                <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">
                  Online registration for this event has closed.{" "}
                  <a href={waitlist} className="font-medium text-primary underline underline-offset-4">
                    Email us
                  </a>{" "}
                  if you&rsquo;d still like to attend.
                </p>
              )}
              {reg.state === "unavailable" && (
                <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">
                  Online registration isn&rsquo;t available just now.{" "}
                  <a href={cta.href.startsWith("mailto:") ? cta.href : `mailto:${contact.emails.general}?subject=${encodeURIComponent(`Registration: ${item.title}`)}`} className="font-medium text-primary underline underline-offset-4">
                    Email us to register
                  </a>
                  .
                </p>
              )}
            </div>
            {reg.state === "open" && (
              <div className="mt-8 max-w-3xl">
                <RegistrationForm slug={item.slug} title={item.title} hasDate={Boolean(item.date)} />
              </div>
            )}
          </section>
        )}
        <Link
          href="/events"
          className="mt-16 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold hover:underline hover:underline-offset-4"
        >
          <ArrowLeft aria-hidden className="h-4 w-4" />
          All events
        </Link>
      </Section>
    </>
  );
}
