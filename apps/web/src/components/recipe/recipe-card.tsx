import Link from "next/link";
import { CUISINE_LABELS, DIET_LABELS, HEALTH_TAG_RULES, type Recipe } from "@tasty365/core";
import { RecipeArt } from "./recipe-art";
import { SaveButton } from "./save-button";
import { VegMark } from "./veg-mark";

/**
 * Photo-first recipe card: a 4:3 photo (same shape everywhere, matching the photos), then
 * cuisine and diet, the title, and time, calories and protein per serving.
 * The save heart sits outside the link so the card never nests one control inside another.
 */
export function RecipeCard({ recipe, eyebrow }: { recipe: Recipe; eyebrow?: string }) {
  const tag = recipe.healthTags.find((t) => t !== "lighter_portion" && t !== "lower_saturated_fat") ?? recipe.healthTags[0];
  const per = recipe.nutrition.perServing;
  const timing =
    recipe.cookMinutes > 0 ? `${recipe.prepMinutes} min prep, ${recipe.cookMinutes} min cooking` : `${recipe.prepMinutes} min prep, no cooking`;
  return (
    <article className="group relative flex h-full flex-col gap-3">
      <Link href={`/recipes/${recipe.slug}`} className="flex h-full flex-col gap-3 rounded-2xl focus-visible:outline-offset-4">
        <div className="relative overflow-hidden rounded-2xl">
          <RecipeArt
            slug={recipe.slug}
            emoji={recipe.emoji}
            title={recipe.title}
            decorative
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw"
            className="aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {tag && (
            <span className="absolute bottom-2.5 left-2.5 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-semibold text-text backdrop-blur-sm">
              {HEALTH_TAG_RULES[tag].label}
            </span>
          )}
        </div>
        <div className="space-y-1 px-0.5">
          {eyebrow && <span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-accent-text">{eyebrow}</span>}
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-subtle">
            {CUISINE_LABELS[recipe.cuisine]} · {DIET_LABELS[recipe.diet]}
          </p>
          <h3 className="flex items-start gap-1.5 font-display text-base leading-snug text-text md:text-[17px]">
            <VegMark diet={recipe.diet} size={14} />
            <span className="line-clamp-2 group-hover:underline group-hover:underline-offset-2">{recipe.title}</span>
          </h3>
          <p className="flex flex-wrap gap-x-2 text-[13px] text-text-subtle">
            <span title={timing}>
              {recipe.totalMinutes} min<span className="sr-only"> ({timing})</span>
            </span>
            <span aria-hidden>·</span>
            <span>{per.kcal} kcal</span>
            <span aria-hidden>·</span>
            <span>{per.protein} g protein</span>
          </p>
        </div>
      </Link>
      <div className="absolute right-2.5 top-2.5">
        <SaveButton slug={recipe.slug} title={recipe.title} compact />
      </div>
    </article>
  );
}
