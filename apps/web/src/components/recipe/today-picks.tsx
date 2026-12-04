"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";
import type { PickSlot, Recipe } from "@tasty365/core";
import { useTodayPicks } from "@/lib/recommendations";
import { RecipeCard } from "./recipe-card";

const LABELS: Record<PickSlot, string> = { veg: "Veg pick of the day", nonVeg: "Non-veg pick of the day", breakfast: "Breakfast idea" };
const SLOTS: PickSlot[] = ["veg", "nonVeg", "breakfast"];

/** Computed in the browser so picks follow the visitor's current day (India time). */
export function TodayPicks() {
  const today = useTodayPicks();

  if (today.mode === "loading") {
    return (
      <div className="grid gap-4 sm:grid-cols-3" aria-busy="true">
        {[0, 1, 2].map((i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-surface-muted" />)}
      </div>
    );
  }

  const items = SLOTS.flatMap((slot) => {
    const p = today.picks[slot];
    if (!p) return [];
    const recipe: Recipe = "recipe" in p ? p.recipe : p;
    const reasons = "reasons" in p ? p.reasons : [];
    return [{ slot, recipe, reasons }];
  });

  if (!items.length) {
    return (
      <p className="rounded-2xl bg-surface-muted p-6 text-text-muted">
        No recipes match your preferences yet. <Link href="/profile" className="font-semibold text-primary">Review preferences</Link>
      </p>
    );
  }
  return (
    <div className="space-y-2">
      <ul className="grid gap-4 sm:grid-cols-3">
        {items.map(({ slot, recipe, reasons }) => (
          <li key={slot} className="flex flex-col gap-2">
            <RecipeCard recipe={recipe} eyebrow={LABELS[slot]} />
            {today.mode === "personal" && (
              <div className="flex items-start justify-between gap-2 px-1 text-sm">
                <p className="text-text-muted">{reasons.length ? `Why: ${reasons.slice(0, 2).join(" · ")}` : "Something different for today"}</p>
                <button
                  onClick={() => today.refresh(slot)}
                  aria-label={`Show something else instead of ${recipe.title}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl px-2 py-1 font-semibold text-primary hover:bg-surface-muted"
                >
                  <RefreshCw size={14} aria-hidden /> Other
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {today.mode === "generic" && (
        <p className="text-sm text-text-muted">
          <Link href="/profile" className="font-semibold text-primary">Set your preferences</Link> for picks chosen for you.
        </p>
      )}
    </div>
  );
}
