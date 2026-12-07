import Link from "next/link";
import { HEALTH_TAG_RULES, type Recipe } from "@tasty365/core";
import { Tilt } from "@/components/tilt";
import { RecipeArt } from "./recipe-art";
import { VegMark } from "./veg-mark";

/**
 * Photo-first recipe card: a rounded photo with the title and a quiet meta line
 * underneath, no box. The photo tilts toward the pointer in 3D with its tag floating above it.
 * Used in grids and in horizontal rows on Home.
 */
export function RecipeCard({ recipe, eyebrow }: { recipe: Recipe; eyebrow?: string }) {
  const tag = recipe.healthTags.find((t) => t !== "lighter_portion" && t !== "lower_saturated_fat") ?? recipe.healthTags[0];
  return (
    <Link href={`/recipes/${recipe.slug}`} className="group flex h-full flex-col gap-3">
      <Tilt className="rounded-2xl">
        <RecipeArt
          slug={recipe.slug}
          emoji={recipe.emoji}
          title={recipe.title}
          sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw"
          className="aspect-[4/5] rounded-2xl sm:aspect-[4/3]"
        />
        {tag && (
          <span className="tilt-pop absolute left-2.5 top-2.5 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-semibold text-text shadow-sm">
            {HEALTH_TAG_RULES[tag].label}
          </span>
        )}
      </Tilt>
      <div className="space-y-1 px-0.5">
        {eyebrow && <span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-accent-text">{eyebrow}</span>}
        <h3 className="flex items-start gap-1.5 font-display text-base leading-snug text-text md:text-[17px]">
          <VegMark diet={recipe.diet} size={14} />
          <span className="line-clamp-2 group-hover:underline group-hover:underline-offset-2">{recipe.title}</span>
        </h3>
        <p className="text-[13px] text-text-subtle">
          {recipe.totalMinutes} min · {recipe.nutrition.perServing.kcal} kcal
        </p>
      </div>
    </Link>
  );
}
