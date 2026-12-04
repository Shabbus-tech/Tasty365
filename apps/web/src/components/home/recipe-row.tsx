import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Recipe } from "@tasty365/core";
import { photoFor } from "@tasty365/content";
import { RecipeCard } from "@/components/recipe/recipe-card";

/** Picks up to `limit` recipes, photographed ones first, in a stable order. */
export function pickRecipes(all: readonly Recipe[], match: (r: Recipe) => boolean, limit = 10) {
  return all
    .filter(match)
    .sort((a, b) => Number(!!photoFor(b.slug)) - Number(!!photoFor(a.slug)))
    .slice(0, limit);
}

/** A titled, horizontally scrolling row of recipe cards with a "See all" link. */
export function RecipeRow({ id, title, subtitle, href, recipes }: { id: string; title: string; subtitle?: string; href: string; recipes: Recipe[] }) {
  if (!recipes.length) return null;
  return (
    <section aria-labelledby={id} className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 id={id} className="font-display text-2xl text-text md:text-[28px]">{title}</h2>
          {subtitle && <p className="text-sm text-text-muted">{subtitle}</p>}
        </div>
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-text hover:underline">
          See all <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
      <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
        {recipes.map((r) => (
          <li key={r.slug} className="w-[44vw] shrink-0 snap-start sm:w-56 lg:w-[264px]">
            <RecipeCard recipe={r} />
          </li>
        ))}
      </ul>
    </section>
  );
}
