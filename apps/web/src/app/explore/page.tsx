import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CUISINE_LABELS, CUISINES, DISH_TYPE_LABELS, HEALTH_TAG_RULES, SMART_COLLECTION_KEYS, SMART_COLLECTIONS, isVegDiet, type Recipe } from "@tasty365/core";
import { RECIPES, photoFor } from "@tasty365/content";
import { Tilt } from "@/components/tilt";

export const metadata: Metadata = { title: "Explore categories", description: "Browse recipes by meal, diet, cuisine, health goal and time." };

interface Tile {
  label: string;
  href: string;
  match: (r: Recipe) => boolean;
  photo?: string;
}

const G = (title: string, tiles: Tile[]) => ({ title, tiles });
const GROUPS = [
  G("Collections", [
    { label: DISH_TYPE_LABELS.salad, href: "/discover?type=salad", match: (r) => r.dishType === "salad", photo: "greek-salad" },
    { label: DISH_TYPE_LABELS.soup, href: "/discover?type=soup", match: (r) => r.dishType === "soup", photo: "tomato-basil-soup" },
    { label: DISH_TYPE_LABELS.dal, href: "/discover?type=dal", match: (r) => r.dishType === "dal", photo: "palak-dal" },
    { label: DISH_TYPE_LABELS.curry, href: "/discover?type=curry", match: (r) => r.dishType === "curry", photo: "chana-masala" },
    { label: DISH_TYPE_LABELS.rice, href: "/discover?type=rice", match: (r) => r.dishType === "rice", photo: "jeera-rice" },
    { label: DISH_TYPE_LABELS.smoothie, href: "/discover?type=smoothie", match: (r) => r.dishType === "smoothie", photo: "mango-lassi-smoothie" },
  ]),
  G(
    "Smart collections",
    SMART_COLLECTION_KEYS.map((c, i) => ({
      label: SMART_COLLECTIONS[c].label,
      href: `/discover?col=${c}`,
      match: SMART_COLLECTIONS[c].match,
      photo: ["masala-omelette", "vegetable-khichdi", "chana-masala", "egg-drop-soup", "rajma", "paneer-bhurji"][i],
    })),
  ),
  G("Meals", [
    { label: "Breakfast", href: "/discover?meal=breakfast", match: (r) => r.mealTypes.includes("breakfast"), photo: "masala-omelette" },
    { label: "Lunch", href: "/discover?meal=lunch", match: (r) => r.mealTypes.includes("lunch"), photo: "rajma" },
    { label: "Dinner", href: "/discover?meal=dinner", match: (r) => r.mealTypes.includes("dinner"), photo: "palak-paneer-soup" },
    { label: "Snacks", href: "/discover?meal=snack", match: (r) => r.mealTypes.includes("snack"), photo: "peanut-chaat" },
  ]),
  G("Diet", [
    { label: "Vegetarian", href: "/discover?diet=veg", match: (r) => isVegDiet(r.diet), photo: "aloo-gobi" },
    { label: "Vegan", href: "/discover?diet=vegan", match: (r) => r.diet === "vegan", photo: "mexican-bean-salad" },
    { label: "Jain-friendly", href: "/discover?jain=1", match: (r) => r.jainFriendly, photo: "lauki-sabzi" },
    { label: "Chicken", href: "/discover?diet=non_veg&meat=chicken", match: (r) => r.proteins.includes("chicken"), photo: "tandoori-chicken" },
    { label: "Mutton", href: "/discover?diet=non_veg&meat=mutton", match: (r) => r.proteins.includes("mutton"), photo: "rogan-josh" },
    { label: "Fish & prawns", href: "/discover?diet=non_veg&meat=fish", match: (r) => r.proteins.includes("fish") || r.proteins.includes("prawn"), photo: "kerala-fish-curry" },
    { label: "Egg", href: "/discover?diet=non_veg&meat=egg", match: (r) => r.proteins.includes("egg"), photo: "egg-curry" },
  ]),
  G("Health goals", [
    { label: HEALTH_TAG_RULES.high_protein.label, href: "/discover?tag=high_protein", match: (r) => r.healthTags.includes("high_protein"), photo: "chicken-tikka" },
    { label: HEALTH_TAG_RULES.high_fibre.label, href: "/discover?tag=high_fibre", match: (r) => r.healthTags.includes("high_fibre"), photo: "black-bean-soup" },
    { label: HEALTH_TAG_RULES.balanced.label, href: "/discover?tag=balanced", match: (r) => r.healthTags.includes("balanced"), photo: "vegetable-khichdi" },
    { label: HEALTH_TAG_RULES.lower_sodium.label, href: "/discover?tag=lower_sodium", match: (r) => r.healthTags.includes("lower_sodium"), photo: "fruit-salad" },
  ]),
  G("Quick", [
    { label: "15 minutes or less", href: "/discover?time=15", match: (r) => r.totalMinutes <= 15, photo: "avocado-egg-toast" },
    { label: "30 minutes or less", href: "/discover?time=30", match: (r) => r.totalMinutes <= 30, photo: "paneer-bhurji" },
  ]),
  G(
    "Cuisines",
    CUISINES.filter((c) => c !== "other").map((c) => {
      const first = RECIPES.find((r) => r.cuisine === c && photoFor(r.slug));
      return { label: CUISINE_LABELS[c], href: `/discover?cuisine=${c}`, match: (r: Recipe) => r.cuisine === c, photo: first?.slug };
    }),
  ),
];

export default function ExplorePage() {
  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h1 className="text-4xl text-text md:text-5xl">Explore categories</h1>
        <p className="text-text-muted">Browse {RECIPES.length} recipes by meal, diet, health goal, time and cuisine.</p>
      </header>
      {GROUPS.map(({ title, tiles }) => {
        const withCounts = tiles.map((t) => ({ ...t, count: RECIPES.filter(t.match).length })).filter((t) => t.count > 0);
        return (
          <section key={title} aria-labelledby={`g-${title}`} className="space-y-4">
            <h2 id={`g-${title}`} className="text-xl font-bold">{title}</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {withCounts.map((t) => {
                const photo = t.photo ? photoFor(t.photo) : undefined;
                return (
                  <li key={t.label} className="reveal-3d">
                    <Link href={t.href} className="group block">
                      <Tilt className="aspect-[4/3] rounded-2xl bg-secondary-soft">
                      <span aria-hidden className="absolute inset-0 overflow-hidden rounded-2xl">
                        {photo && <Image src={photo.path} alt="" fill sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw" className="object-cover" />}
                        <span className="absolute inset-0 bg-gradient-to-t from-primary-pressed/90 via-primary-pressed/30 to-transparent" />
                      </span>
                      <span className="tilt-pop absolute inset-x-3 bottom-2 text-on-primary">
                        <span className="block font-bold leading-tight">{t.label}</span>
                        <span className="text-xs opacity-90">{t.count} {t.count === 1 ? "recipe" : "recipes"}</span>
                      </span>
                      </Tilt>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
