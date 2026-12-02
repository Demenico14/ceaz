import Image from "next/image"
import type { Leader } from "@/content/schema"
import { isPlaceholder } from "@/content/placeholder"
import { photoPlaceholders } from "@/content/photo-placeholders"
import { Text } from "./text"
import { ExpandableBio } from "./expandable-bio"

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
}

/**
 * A person in the leadership pages. Shows a portrait (or initials until a
 * photo arrives). People not yet confirmed render as a compact text row
 * instead of an empty portrait tile, so placeholders don't dominate the page.
 * On phones, cards are horizontal (small portrait beside the name) to keep the list short.
 */
export function PersonCard({
  person,
  large = false,
  compact = false,
  showBio = false,
  showName = true,
  headingAs: Heading = "h3",
}: {
  person: Leader
  large?: boolean
  /** A short row (small initials or photo beside the name) for long lists such as committees. */
  compact?: boolean
  /** Show the person's short bio under their name (the presidium). */
  showBio?: boolean
  /** Hide the name when a nearby heading already shows it. */
  showName?: boolean
  headingAs?: "h2" | "h3" | "p"
}) {
  if (isPlaceholder(person.name)) {
    return (
      <article className="rounded-lg border border-dashed border-input p-5">
        <p className="font-medium">
          <Text value={person.role} />
        </p>
        <p className="mt-1 text-sm text-muted-foreground">To be announced</p>
      </article>
    )
  }

  if (compact) {
    return (
      <article className="flex items-center gap-4">
        <div className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-card text-primary">
          {person.photo ? (
            <Image src={person.photo} alt={`Portrait of ${person.name}`} fill sizes="56px" className="object-cover" />
          ) : (
            <span className="text-lg font-semibold" aria-hidden>
              {initials(person.name)}
            </span>
          )}
        </div>
        <div className="min-w-0">
          {showName && (
            <Heading className="text-lg font-semibold leading-snug">
              <Text value={person.name} />
            </Heading>
          )}
          <p className="text-[15px] font-medium text-primary">
            <Text value={person.role} />
          </p>
          {person.organisation && (
            <p className="text-sm text-muted-foreground">
              <Text value={person.organisation} />
            </p>
          )}
        </div>
      </article>
    )
  }

  // Same loading treatment as <Photo>: blurred preview + shimmer, then the portrait fades in.
  const preview = person.photo ? photoPlaceholders[person.photo] : undefined
  const portrait = person.photo ? (
    <>
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element -- inline data URI, nothing to optimise
        <img src={preview.src} alt="" aria-hidden className="photo-preview" />
      )}
      <span aria-hidden className="photo-shimmer" />
      <Image
        src={person.photo}
        alt={`Portrait of ${person.name}`}
        fill
        sizes="(max-width: 768px) 30vw, 33vw"
        className="photo-main object-cover"
      />
    </>
  ) : (
    <div className="grid h-full place-items-center bg-tint text-primary">
      <span className={large ? "text-3xl font-semibold sm:text-7xl" : "text-2xl font-semibold sm:text-5xl"} aria-hidden>
        {initials(person.name)}
      </span>
      <span className="absolute bottom-3 left-3 hidden rounded-full bg-white/80 px-2.5 py-0.5 text-sm text-muted-foreground sm:inline">
        Photo to come
      </span>
    </div>
  )

  if (showBio) {
    // Profile layout (the presidium): a small portrait beside the name, the bio trimmed beside it
    // so cards with long, short or no bios still line up. On phones the bio drops below.
    return (
      <article className="scroll-mt-24 grid grid-cols-[5rem_1fr] items-center gap-x-5 gap-y-4 sm:grid-cols-[9rem_1fr] sm:items-start sm:gap-x-7 lg:grid-cols-[10rem_1fr]">
        <div
          className="photo relative aspect-square w-full overflow-hidden rounded-full sm:row-span-2 sm:aspect-[4/5] sm:rounded-xl"
          style={preview ? { backgroundColor: preview.color } : undefined}
          suppressHydrationWarning
        >
          {person.photo ? (
            <>
              {/* Initials underneath: seen while the photo loads, or if it fails. */}
              <span aria-hidden className="absolute inset-0 grid place-items-center bg-tint text-2xl font-semibold text-primary sm:text-4xl">
                {initials(person.name)}
              </span>
              {portrait}
            </>
          ) : (
            <div className="grid h-full place-items-center bg-tint text-primary">
              <span className="text-2xl font-semibold sm:text-4xl" aria-hidden>
                {initials(person.name)}
              </span>
            </div>
          )}
        </div>
        <div>
          {showName && (
            <Heading className="mb-1 text-xl font-semibold lg:text-2xl">
              <Text value={person.name} />
            </Heading>
          )}
          <p className="mb-1 font-medium text-primary">
            <Text value={person.role} />
          </p>
          {person.organisation && (
            <p className="text-sm text-muted-foreground">
              <Text value={person.organisation} />
            </p>
          )}
        </div>
        {person.bio.length > 0 && (
          <div className="col-span-2 sm:col-span-1 sm:col-start-2">
            <ExpandableBio paragraphs={person.bio} name={person.name} />
          </div>
        )}
      </article>
    )
  }

  return (
    <article className="flex items-center gap-5 sm:block">
      <div
        className="photo relative aspect-square w-24 shrink-0 rounded-full sm:mb-5 sm:aspect-[4/5] sm:w-full sm:rounded-xl"
        style={preview ? { backgroundColor: preview.color } : undefined}
        // The boot script adds data-loaded before React hydrates.
        suppressHydrationWarning
      >
        {portrait}
      </div>
      <div>
        {showName && (
          <Heading className={large ? "mb-1 text-3xl font-semibold" : "mb-1 text-xl font-semibold lg:text-2xl"}>
            <Text value={person.name} />
          </Heading>
        )}
        <p className="mb-1 font-medium text-primary">
          <Text value={person.role} />
        </p>
        {person.organisation && (
          <p className="text-sm text-muted-foreground">
            <Text value={person.organisation} />
          </p>
        )}
      </div>
    </article>
  )
}
