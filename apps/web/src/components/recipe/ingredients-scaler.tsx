"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingBasket } from "lucide-react";
import { addCustomGroceryItem } from "@tasty365/api";
import { formatAmount, formatMetric, localDateKey, weekStart, type Recipe } from "@tasty365/core";
import { Button } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/use-account";

type Units = "written" | "metric";

export function IngredientsScaler({ recipe }: { recipe: Recipe }) {
  const { state } = useAccount();
  // Start at the user's household size (from onboarding); they can still change it here.
  const household = state.status === "signed_in" && state.profile?.onboarding_completed_at ? state.profile.household_size : null;
  const [chosen, setServings] = useState<number | null>(null);
  const servings = chosen ?? Math.min(12, Math.max(1, household ?? recipe.servings));
  const [units, setUnits] = useState<Units>("written");
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState<{ count: number } | { error: string } | null>(null);

  const amount = (l: Recipe["ingredients"][number]) =>
    units === "metric" ? formatMetric(l, recipe.servings, servings) : formatAmount(l, recipe.servings, servings);

  async function addToList() {
    const supabase = getSupabase();
    if (!supabase) return;
    setAdding(true);
    setAdded(null);
    const week = weekStart(localDateKey(new Date()));
    // Everything you'd buy (not water or optional garnishes), with amounts for the chosen servings.
    const lines = recipe.ingredients.filter((l) => !l.optional && l.aisle !== "none");
    let count = 0;
    for (const l of lines) {
      const label = `${l.name} — ${amount(l)} (${recipe.title})`.slice(0, 80);
      const r = await addCustomGroceryItem(supabase, week, label);
      if (!r.ok) {
        setAdding(false);
        return setAdded({ error: r.error });
      }
      count++;
    }
    setAdding(false);
    setAdded({ count });
  }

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="radiogroup" aria-label="Units" className="inline-flex rounded-full bg-surface-muted p-1 text-sm">
          {(["written", "metric"] as const).map((u) => (
            <button
              key={u}
              type="button"
              role="radio"
              aria-checked={units === u}
              onClick={() => setUnits(u)}
              className={`rounded-full px-3 py-1 font-medium ${units === u ? "bg-surface text-primary shadow-sm" : "text-text-muted"}`}
            >
              {u === "written" ? "Cups & spoons" : "Grams (metric)"}
            </button>
          ))}
        </div>
        {state.status === "signed_in" ? (
          <Button variant="secondary" className="!min-h-9" onClick={addToList} disabled={adding}>
            <ShoppingBasket size={16} aria-hidden /> {adding ? "Adding…" : "Add to grocery list"}
          </Button>
        ) : (
          <Link href={`/login?next=/recipes/${recipe.slug}`} className="inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-semibold text-primary ring-1 ring-border hover:bg-surface-muted">
            <ShoppingBasket size={16} aria-hidden /> Sign in to add to your list
          </Link>
        )}
      </div>
      {added && (
        <p role="status" className={`rounded-md px-4 py-2 text-sm ${"error" in added ? "bg-danger-soft text-danger" : "bg-secondary-soft text-primary"}`}>
          {"error" in added ? (
            added.error
          ) : (
            <>
              Added {added.count} items to this week&rsquo;s grocery list.{" "}
              <Link href="/grocery" className="font-semibold underline">View list</Link>
            </>
          )}
        </p>
      )}
      <ul className="divide-y divide-border rounded-lg bg-surface ring-1 ring-border">
        {recipe.ingredients.map((l, i) => (
          <li key={i} className="grid grid-cols-[7rem_1fr] gap-3 px-4 py-3 text-sm sm:grid-cols-[9rem_1fr]">
            <span className="font-semibold tabular-nums">{amount(l)}</span>
            <span>
              {l.name}
              {l.note && <span className="text-text-muted">, {l.note}</span>}
              {l.optional && <span className="text-text-subtle"> (optional)</span>}
            </span>
          </li>
        ))}
      </ul>
      {units === "metric" && <p className="text-xs text-text-subtle">Gram weights are converted from cups, spoons and pieces and are approximate.</p>}
    </section>
  );
}
