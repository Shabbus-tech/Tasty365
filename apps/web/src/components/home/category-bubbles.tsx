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
  { label: "Snacks", slug: "peanut-chaat", href: "/discover?meal=snack" },
  { label: "Chicken", slug: "tandoori-chicken", href: "/discover?diet=non_veg&meat=chicken" },
  { label: "Fish", slug: "kerala-fish-curry", href: "/discover?diet=non_veg&meat=fish" },
  { label: "Vegan", slug: "mexican-bean-salad", href: "/discover?diet=vegan" },
];

/** Round photo shortcuts into Discover, sitting on the blue band. */
export function CategoryBubbles() {
  return (
    <nav aria-label="Browse categories">
      <ul className="flex gap-4 overflow-x-auto px-1 pb-2 pt-1 [scrollbar-width:none] md:justify-between [&::-webkit-scrollbar]:hidden">
        {CATEGORIES.map((c) => {
          const photo = photoFor(c.slug);
          return (
            <li key={c.label} className="shrink-0">
              <Link href={c.href} className="group flex w-20 flex-col items-center gap-2 text-center">
                <span className="relative block h-18 w-18 overflow-hidden rounded-full bg-surface ring-4 ring-surface shadow-md transition-transform group-hover:-translate-y-0.5">
                  {photo && <Image src={photo.path} alt="" fill sizes="72px" className="object-cover" />}
                </span>
                <span className="text-sm font-semibold text-on-primary">{c.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
