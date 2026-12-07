import Image from "next/image";
import Link from "next/link";
import { BROWSE_CATEGORIES, browseQuery, photoFor } from "@tasty365/content";

/**
 * Round photo shortcuts into Discover, gliding sideways as a marquee. The list is drawn twice so
 * the loop is seamless; the copy is hidden from screen readers and keyboard. Hover or focus pauses
 * it, and with reduced motion it becomes a normal scrollable row.
 */
export function CategoryBubbles() {
  const list = (copy: boolean) => (
    <ul className={`flex shrink-0 ${copy ? "marquee-copy" : ""}`} aria-hidden={copy || undefined}>
      {BROWSE_CATEGORIES.map((c) => {
        const photo = photoFor(c.slug);
        return (
          <li key={c.label} className="shrink-0 pr-3 md:pr-5">
            <Link
              href={`/discover?${browseQuery(c.filter)}`}
              tabIndex={copy ? -1 : undefined}
              className="group flex w-[76px] flex-col items-center gap-2 text-center md:w-20"
            >
              <span className="press-3d relative block h-[72px] w-[72px] overflow-hidden rounded-full bg-surface-muted shadow-sm ring-1 ring-border group-hover:-translate-y-1 group-hover:shadow-md group-hover:ring-2 group-hover:ring-text md:h-20 md:w-20">
                {photo && <Image src={photo.path} alt="" fill sizes="80px" className="object-cover" />}
              </span>
              <span className="text-[13px] font-medium text-text">{c.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
  return (
    <nav aria-label="Browse categories" className="marquee no-scrollbar -mx-4 px-4 pb-3 pt-2 md:mx-0 md:px-0">
      <div className="marquee-track flex w-max">
        {list(false)}
        {list(true)}
      </div>
    </nav>
  );
}
