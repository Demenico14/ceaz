import Image from "next/image"
import type { Photo as PhotoData } from "@/content/images"
import { photoPlaceholders } from "@/content/photo-placeholders"
import { cn } from "@/lib/utils"

/**
 * A registered photo with the site's consistent treatment (radius,
 * slight desaturation). Give it a sized box via className, e.g. "aspect-[4/5]".
 *
 * While the photo downloads, the frame shows a blurred 20px preview of it
 * (from content/photo-placeholders.ts, made by `pnpm placeholders`) with a
 * soft shimmer, then the photo fades in. No JavaScript bundle is needed: the
 * boot script in <head> marks each frame `data-loaded` when its photo arrives
 * (see lib/consent-boot.ts), and without scripts photos simply show as normal.
 */
export function Photo({
  photo,
  className,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  rounded = true,
}: {
  photo: PhotoData
  className?: string
  sizes?: string
  priority?: boolean
  rounded?: boolean
}) {
  const preview = photoPlaceholders[photo.src]
  const objectPosition = photo.position ?? "50% 50%"
  return (
    <div
      className={cn("photo relative", !rounded && "rounded-none", className)}
      style={preview ? { backgroundColor: preview.color } : undefined}
      // The boot script adds data-loaded before React hydrates.
      suppressHydrationWarning
    >
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element -- inline data URI, nothing to optimise
        <img src={preview.src} alt="" aria-hidden className="photo-preview" style={{ objectPosition }} />
      )}
      <span aria-hidden className="photo-shimmer" />
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        priority={priority}
        // Above-the-fold photos (priority) show the moment they arrive: fading
        // them in would hold back the page's largest paint by ~0.4s.
        className={cn("photo-main object-cover", priority && "photo-eager")}
        style={{ objectPosition }}
      />
    </div>
  )
}
