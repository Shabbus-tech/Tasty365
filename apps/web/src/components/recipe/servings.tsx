"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { formatAmount, formatMetric, type Recipe } from "@tasty365/core";
import { useAccount } from "@/lib/use-account";

export type Units = "written" | "metric";

type Servings = {
  servings: number;
  setServings: (n: number) => void;
  units: Units;
  setUnits: (u: Units) => void;
  /** Amount text for an ingredient line at the chosen servings and units. */
  amount: (l: Recipe["ingredients"][number]) => string;
};

const Ctx = createContext<Servings | null>(null);

/** Shares the chosen servings and units between the ingredient list and the method steps. */
export function ServingsProvider({ recipe, children }: { recipe: Recipe; children: ReactNode }) {
  const { state } = useAccount();
  // Start at the user's household size (from onboarding); they can still change it.
  const household = state.status === "signed_in" && state.profile?.onboarding_completed_at ? state.profile.household_size : null;
  const [chosen, setServings] = useState<number | null>(null);
  const servings = chosen ?? Math.min(12, Math.max(1, household ?? recipe.servings));
  const [units, setUnits] = useState<Units>("written");
  const amount = (l: Recipe["ingredients"][number]) =>
    units === "metric" ? formatMetric(l, recipe.servings, servings) : formatAmount(l, recipe.servings, servings);
  return <Ctx.Provider value={{ servings, setServings, units, setUnits, amount }}>{children}</Ctx.Provider>;
}

export function useServings(recipe: Recipe): Servings {
  const ctx = useContext(Ctx);
  if (ctx) return ctx;
  // Outside a provider (e.g. cooking mode): the recipe's own servings.
  return {
    servings: recipe.servings,
    setServings: () => {},
    units: "written",
    setUnits: () => {},
    amount: (l) => formatAmount(l, recipe.servings, recipe.servings),
  };
}
