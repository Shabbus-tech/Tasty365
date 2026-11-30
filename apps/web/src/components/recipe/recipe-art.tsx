import Image from "next/image";
import { photoFor } from "@tasty365/content";

/** Recipe photo (freely licensed, credited on the recipe page), or emoji art when there is none. */
export function RecipeArt({
  slug,
  emoji,
  title,
  className = "",
  sizes = "(min-width: 768px) 33vw, 100vw",
  priority = false,
}: {
  slug: string;
  emoji: string;
  title: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const photo = photoFor(slug);
  if (photo) {
    return (
      <div className={`relative overflow-hidden bg-surface-muted ${className}`}>
        <Image src={photo.path} alt={`Photo of ${title}`} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={`${title} (photo coming soon)`}
      className={`flex items-center justify-center bg-gradient-to-br from-secondary-soft to-surface-muted ${className}`}
    >
      <span aria-hidden className="text-[clamp(2.5rem,8vw,4.5rem)] drop-shadow-sm">
        {emoji}
      </span>
    </div>
  );
}
