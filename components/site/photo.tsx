import Image from "next/image"
import type { Photo as PhotoData } from "@/content/images"
import { cn } from "@/lib/utils"

/**
 * A registered photo with the site's consistent treatment (radius,
 * slight desaturation). Give it a sized box via className, e.g. "aspect-[4/5]".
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
  return (
    <div className={cn("photo relative", !rounded && "rounded-none", className)}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
        style={{ objectPosition: photo.position ?? "50% 50%" }}
      />
    </div>
  )
}
