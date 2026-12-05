import Image from "next/image";
import Link from "next/link";
import { BROWSE_CATEGORIES, browseQuery, photoFor } from "@tasty365/content";


/** Round photo shortcuts into Discover. */
export function CategoryBubbles() {
  return (
    <nav aria-label="Browse categories">
      <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 pt-1 md:mx-0 md:gap-5 md:px-0">
        {BROWSE_CATEGORIES.map((c) => {
          const photo = photoFor(c.slug);
          return (
            <li key={c.label} className="shrink-0">
              <Link href={`/discover?${browseQuery(c.filter)}`} className="group flex w-[76px] flex-col items-center gap-2 text-center md:w-20">
                <span className="relative block h-[72px] w-[72px] overflow-hidden rounded-full bg-surface-muted ring-1 ring-border transition group-hover:ring-2 group-hover:ring-text md:h-20 md:w-20">
                  {photo && <Image src={photo.path} alt="" fill sizes="80px" className="object-cover" />}
                </span>
                <span className="text-[13px] font-medium text-text">{c.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
