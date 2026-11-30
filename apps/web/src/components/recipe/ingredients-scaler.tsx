"use client";

import { useState } from "react";
import { formatAmount, type Recipe } from "@tasty365/core";
import { Button } from "@/components/ui";
import { useAccount } from "@/lib/use-account";

export function IngredientsScaler({ recipe }: { recipe: Recipe }) {
  const { state } = useAccount();
  // Start at the user's household size (from onboarding); they can still change it here.
  const household = state.status === "signed_in" && state.profile?.onboarding_completed_at ? state.profile.household_size : null;
  const [chosen, setServings] = useState<number | null>(null);
  const servings = chosen ?? Math.min(12, Math.max(1, household ?? recipe.servings));
  return (
    <section aria-labelledby="ingredients" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="ingredients" className="text-xl font-semibold">
          Ingredients
        </h2>
        <div className="flex items-center gap-2" role="group" aria-label="Servings">
          <Button variant="secondary" className="!min-h-9 !px-3" aria-label="Fewer servings" disabled={servings <= 1} onClick={() => setServings(servings - 1)}>
            −
          </Button>
          <span className="min-w-24 text-center text-sm font-medium" aria-live="polite">
            {servings} {servings === 1 ? "serving" : "servings"}
          </span>
          <Button variant="secondary" className="!min-h-9 !px-3" aria-label="More servings" disabled={servings >= 12} onClick={() => setServings(servings + 1)}>
            +
          </Button>
        </div>
      </div>
      <ul className="divide-y divide-border rounded-lg bg-surface ring-1 ring-border">
        {recipe.ingredients.map((l, i) => (
          <li key={i} className="grid grid-cols-[7rem_1fr] gap-3 px-4 py-3 text-sm sm:grid-cols-[9rem_1fr]">
            <span className="font-semibold tabular-nums">{formatAmount(l, recipe.servings, servings)}</span>
            <span>
              {l.name}
              {l.note && <span className="text-text-muted">, {l.note}</span>}
              {l.optional && <span className="text-text-subtle"> (optional)</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
