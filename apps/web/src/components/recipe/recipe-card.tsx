import Link from "next/link";
import { Clock } from "lucide-react";
import { HEALTH_TAG_RULES, type Recipe } from "@tasty365/core";
import { RecipeArt } from "./recipe-art";
import { VegMark } from "./veg-mark";

export function RecipeCard({ recipe, eyebrow }: { recipe: Recipe; eyebrow?: string }) {
  const tag = recipe.healthTags.find((t) => t !== "lighter_portion" && t !== "lower_saturated_fat") ?? recipe.healthTags[0];
  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-lg bg-surface ring-1 ring-border transition-shadow hover:shadow-md hover:ring-secondary"
    >
      <RecipeArt slug={recipe.slug} emoji={recipe.emoji} title={recipe.title} className="aspect-[16/10]" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        {eyebrow && <span className="text-xs font-semibold uppercase tracking-wide text-accent-text">{eyebrow}</span>}
        <div className="flex items-start gap-2">
          <VegMark diet={recipe.diet} size={16} />
          <h3 className="font-semibold leading-snug group-hover:text-primary">{recipe.title}</h3>
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock size={14} aria-hidden /> {recipe.totalMinutes} min
          </span>
          <span>{recipe.nutrition.perServing.kcal} kcal</span>
          {tag && <span className="rounded-full bg-secondary-soft px-2 py-0.5 text-xs font-medium text-primary">{HEALTH_TAG_RULES[tag].label}</span>}
        </div>
      </div>
    </Link>
  );
}
