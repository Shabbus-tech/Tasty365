"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { MEAL_TYPE_LABELS, discoverRecipes, formatDay, type MealType, type Recipe, type UserConstraints } from "@tasty365/core";
import { RECIPES } from "@tasty365/content";
import { VegMark } from "@/components/recipe/veg-mark";

/** Dialog to choose a recipe for a planner slot. Only safe recipes are offered. */
export function RecipePicker({
  date,
  mealType,
  user,
  heading,
  onPick,
  onClose,
}: {
  heading?: string;
  date: string;
  mealType: MealType;
  user: UserConstraints | null;
  onPick: (r: Recipe) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [allMeals, setAllMeals] = useState(false);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const { recipes, hiddenForUser } = discoverRecipes(RECIPES, { query, mealType: allMeals ? undefined : mealType }, user);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="picker-title"
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-xl bg-surface p-0 text-text shadow-xl backdrop:bg-black/40"
    >
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 id="picker-title" className="font-semibold">
          {heading ?? `${MEAL_TYPE_LABELS[mealType]} · ${formatDay(date)}`}
        </h2>
        <button onClick={() => ref.current?.close()} aria-label="Close" className="rounded-md p-1 hover:bg-surface-muted">
          <X size={20} aria-hidden />
        </button>
      </div>
      <div className="space-y-3 p-4">
        <input
          autoFocus
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search recipes"
          aria-label="Search recipes"
          className="w-full rounded-md border border-border px-4 py-2.5 outline-none focus:border-primary"
        />
        <label className="flex items-center gap-2 text-sm text-text-muted">
          <input type="checkbox" checked={allMeals} onChange={(e) => setAllMeals(e.target.checked)} />
          Show recipes for any meal
        </label>
        <ul className="max-h-[50vh] divide-y divide-border overflow-y-auto">
          {recipes.map((r) => (
            <li key={r.slug}>
              <button
                onClick={() => {
                  onPick(r);
                  ref.current?.close();
                }}
                className="flex w-full items-center gap-3 px-2 py-3 text-left hover:bg-surface-muted"
              >
                <span className="text-2xl" aria-hidden>{r.emoji}</span>
                <VegMark diet={r.diet} size={14} />
                <span className="flex-1 font-medium">{r.title}</span>
                <span className="text-sm text-text-muted">{r.totalMinutes} min</span>
              </button>
            </li>
          ))}
        </ul>
        {!recipes.length && <p className="py-6 text-center text-sm text-text-muted">No matching recipes.</p>}
        {hiddenForUser > 0 && <p className="text-xs text-text-subtle">{hiddenForUser} hidden based on your diet and allergies.</p>}
      </div>
    </dialog>
  );
}
