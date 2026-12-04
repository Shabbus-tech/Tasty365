import Image from "next/image";
import Link from "next/link";
import { photoFor } from "@tasty365/content";

const CATEGORIES = [
  { label: "Salads", slug: "greek-salad", href: "/discover?type=salad" },
  { label: "Soups", slug: "tomato-basil-soup", href: "/discover?type=soup" },
  { label: "Breakfast", slug: "masala-omelette", href: "/discover?meal=breakfast" },
  { label: "Dal", slug: "palak-dal", href: "/discover?type=dal" },
  { label: "Curries", slug: "chana-masala", href: "/discover?type=curry" },
  { label: "Rice", slug: "jeera-rice", href: "/discover?type=rice" },
  { label: "Smoothies", slug: "mango-lassi-smoothie", href: "/discover?type=smoothie" },
  { label: "Snacks", slug: "peanut-chaat", href: "/discover?meal=snack" },
  { label: "Chicken", slug: "tandoori-chicken", href: "/discover?diet=non_veg&meat=chicken" },
  { label: "Fish", slug: "kerala-fish-curry", href: "/discover?diet=non_veg&meat=fish" },
  { label: "Vegan", slug: "mexican-bean-salad", href: "/discover?diet=vegan" },
];

/** Round photo shortcuts into Discover. */
export function CategoryBubbles() {
  return (
    <nav aria-label="Browse categories">
      <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 pt-1 md:mx-0 md:gap-5 md:px-0">
        {CATEGORIES.map((c) => {
          const photo = photoFor(c.slug);
          return (
            <li key={c.label} className="shrink-0">
              <Link href={c.href} className="group flex w-[76px] flex-col items-center gap-2 text-center md:w-20">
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
