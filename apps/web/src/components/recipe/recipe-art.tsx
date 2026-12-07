import Image from "next/image";
import { ImageOff } from "lucide-react";
import { photoFor } from "@tasty365/content";

/**
 * Recipe photo (freely licensed, credited on the recipe page). Recipes still waiting for a real photo
 * (listed in docs/PHOTO_GAPS.md) get a calm neutral tile, never an unrelated stock image.
 */
export function RecipeArt({
  slug,
  emoji,
  title,
  className = "",
  sizes = "(min-width: 768px) 33vw, 100vw",
  priority = false,
  decorative = false,
}: {
  slug: string;
  emoji: string;
  title: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Inside a link that already names the recipe (cards): hide the image from screen readers. */
  decorative?: boolean;
}) {
  const photo = photoFor(slug);
  if (photo) {
    return (
      <div className={`relative overflow-hidden bg-surface-muted ${className}`}>
        <Image src={photo.path} alt={decorative ? "" : `Photo of ${title}`} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  return (
    <div
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : `${title} (photo coming soon)`}
      aria-hidden={decorative || undefined}
      className={`flex flex-col items-center justify-center gap-1.5 bg-surface-muted text-text-subtle ${className}`}
    >
      <span aria-hidden className="text-[clamp(1.75rem,5vw,2.75rem)] opacity-80">
        {emoji}
      </span>
      <span aria-hidden className="inline-flex items-center gap-1 text-[11px] font-medium">
        <ImageOff size={12} /> Photo coming soon
      </span>
    </div>
  );
}
