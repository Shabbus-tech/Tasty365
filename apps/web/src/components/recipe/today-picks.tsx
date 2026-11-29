"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { dailyPicks, localDateKey, type DailyPicks } from "@tasty365/core";
import { RECIPES } from "@tasty365/content";
import { constraintsFor } from "@/lib/account-hooks";
import { useAccount } from "@/lib/use-account";
import { RecipeCard } from "./recipe-card";

/** Computed in the browser so the pick follows the visitor's current day (India time). */
export function TodayPicks() {
  const { state } = useAccount();
  const [picks, setPicks] = useState<DailyPicks | null>(null);
  const user = constraintsFor(state);
  const settled = state.status !== "loading";

  useEffect(() => {
    if (settled) setPicks(dailyPicks(RECIPES, localDateKey(new Date()), user)); // eslint-disable-line react-hooks/set-state-in-effect
  }, [settled, state]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!picks) {
    return (
      <div className="grid gap-4 sm:grid-cols-3" aria-busy="true">
        {[0, 1, 2].map((i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-lg bg-surface-muted" />)}
      </div>
    );
  }
  const items = [
    picks.veg && { r: picks.veg, label: "Veg pick of the day" },
    picks.nonVeg && { r: picks.nonVeg, label: "Non-veg pick of the day" },
    picks.breakfast && { r: picks.breakfast, label: "Breakfast idea" },
  ].filter(Boolean) as { r: NonNullable<DailyPicks["veg"]>; label: string }[];

  if (!items.length) {
    return (
      <p className="rounded-lg bg-surface-muted p-6 text-text-muted">
        No recipes match your preferences yet. <Link href="/profile" className="font-semibold text-primary">Review preferences</Link>
      </p>
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {items.map(({ r, label }) => <li key={label}><RecipeCard recipe={r} eyebrow={label} /></li>)}
    </ul>
  );
}
