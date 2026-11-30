"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock, RefreshCw } from "lucide-react";
import { photoFor } from "@tasty365/content";
import type { PickSlot, Recipe } from "@tasty365/core";
import { SaveButton } from "@/components/recipe/save-button";
import { VegMark } from "@/components/recipe/veg-mark";
import { useTodayPicks } from "@/lib/recommendations";

const LABELS: Record<PickSlot, string> = { veg: "Veg pick", nonVeg: "Non-veg pick", breakfast: "Breakfast" };
const SLOTS: PickSlot[] = ["veg", "nonVeg", "breakfast"];

/** Today's personal picks as warm amber cards with a round dish photo. */
export function Recommended() {
  const today = useTodayPicks();
  if (today.mode === "loading") {
    return (
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5" aria-busy="true">
        {[0, 1, 2].map((i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-accent-soft" />)}
      </div>
    );
  }
  const items = SLOTS.flatMap((slot) => {
    const p = today.picks[slot];
    if (!p) return [];
    return [{ slot, recipe: ("recipe" in p ? p.recipe : p) as Recipe, reasons: "reasons" in p ? p.reasons : [] }];
  });
  if (!items.length) {
    return (
      <p className="rounded-2xl bg-accent-soft p-6 text-text-muted">
        No recipes match your preferences yet. <Link href="/profile" className="font-semibold text-primary">Review preferences</Link>
      </p>
    );
  }
  return (
    <div className="space-y-3">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
        {items.map(({ slot, recipe, reasons }) => {
          const photo = photoFor(recipe.slug);
          return (
            <li key={slot} className="relative flex flex-col rounded-2xl bg-gradient-to-b from-accent-light/45 to-accent-soft p-3 shadow-sm ring-1 ring-accent-light/40 md:p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-on-primary">{LABELS[slot]}</span>
                <SaveButton slug={recipe.slug} title={recipe.title} compact />
              </div>
              <Link href={`/recipes/${recipe.slug}`} className="mt-2 flex flex-1 flex-col gap-2">
                <span className="relative mx-auto block aspect-square w-[82%] overflow-hidden md:w-[62%] rounded-full bg-surface ring-4 ring-surface shadow-md">
                  {photo ? (
                    <Image src={photo.path} alt="" fill sizes="(min-width: 768px) 260px, 40vw" className="object-cover" />
                  ) : (
                    <span aria-hidden className="flex h-full items-center justify-center text-5xl">{recipe.emoji}</span>
                  )}
                </span>
                <span className="mt-1 flex items-start gap-1.5">
                  <VegMark diet={recipe.diet} size={14} />
                  <h3 className="line-clamp-2 text-sm font-bold leading-snug md:text-base">{recipe.title}</h3>
                </span>
                <span className="mt-auto flex items-end justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                    <Clock size={13} aria-hidden /> {recipe.totalMinutes} min
                  </span>
                  <span className="text-right leading-none">
                    <span className="text-lg font-extrabold text-primary md:text-xl">{recipe.nutrition.perServing.kcal}</span>
                    <span className="block text-[11px] text-text-muted">kcal/serving</span>
                  </span>
                </span>
              </Link>
              {today.mode === "personal" && (
                <div className="mt-2 flex items-center justify-between gap-2 border-t border-accent-light/50 pt-2 text-xs">
                  <span className="line-clamp-1 text-text-muted">{reasons.length ? `Why: ${reasons[0]}` : "Something different for today"}</span>
                  <button onClick={() => today.refresh(slot)} aria-label={`Show something else instead of ${recipe.title}`} className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary">
                    <RefreshCw size={12} aria-hidden /> Other
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {today.mode === "generic" && (
        <p className="text-sm text-text-muted">
          <Link href="/profile" className="font-semibold text-primary">Set your preferences</Link> for picks chosen for you.
        </p>
      )}
    </div>
  );
}
