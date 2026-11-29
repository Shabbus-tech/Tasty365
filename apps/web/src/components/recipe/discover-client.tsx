"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { Search } from "lucide-react";
import {
  CUISINE_LABELS,
  CUISINES,
  HEALTH_TAG_RULES,
  HEALTH_TAGS,
  MEAL_TYPE_LABELS,
  MEAL_TYPES,
  discoverRecipes,
  type Cuisine,
  type HealthTag,
  type MealType,
  type RecipeFilters,
} from "@tasty365/core";
import { RECIPES } from "@tasty365/content";
import { constraintsFor } from "@/lib/account-hooks";
import { useAccount } from "@/lib/use-account";
import { RecipeCard } from "./recipe-card";

const TIMES = [15, 30, 60] as const;
const oneOf = <T extends string>(values: readonly T[], v: string | null): T | undefined =>
  v && (values as readonly string[]).includes(v) ? (v as T) : undefined;

/** Filters live in the URL so results can be shared and survive reloads. */
function readFilters(p: URLSearchParams): RecipeFilters {
  const time = Number(p.get("time"));
  return {
    query: p.get("q") ?? undefined,
    veg: oneOf(["veg", "non_veg"] as const, p.get("diet")),
    mealType: oneOf<MealType>(MEAL_TYPES, p.get("meal")),
    cuisine: oneOf<Cuisine>(CUISINES, p.get("cuisine")),
    maxMinutes: TIMES.includes(time as (typeof TIMES)[number]) ? time : undefined,
    healthTag: oneOf<HealthTag>(HEALTH_TAGS, p.get("tag")),
    jainOnly: p.get("jain") === "1" || undefined,
  };
}

export function DiscoverClient() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { state } = useAccount();
  const filters = readFilters(new URLSearchParams(params.toString()));
  const user = constraintsFor(state);
  const { recipes, hiddenForUser } = useMemo(() => discoverRecipes(RECIPES, filters, user), [params, state]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key: string, value: string | undefined) => {
    // Build from the live address, not the last render: quick taps and typing would
    // otherwise overwrite each other's filters.
    const p = new URLSearchParams(window.location.search);
    if (value) p.set(key, value);
    else p.delete(key);
    router.replace(`${pathname}${p.size ? `?${p}` : ""}`, { scroll: false });
  };
  const chip = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition-colors ${active ? "bg-primary text-on-primary ring-primary" : "bg-surface text-text ring-border hover:ring-secondary"}`;
  const anyFilter = [...params.keys()].length > 0;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Discover</h1>
        <p className="text-text-muted">Healthy Indian recipes with honest, calculated nutrition.</p>
      </header>

      <label className="relative block">
        <span className="sr-only">Search recipes</span>
        <Search size={18} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-subtle" />
        <input
          type="search"
          defaultValue={filters.query}
          onChange={(e) => set("q", e.target.value.trim() || undefined)}
          placeholder="Search dal, paneer, palak, chicken…"
          className="w-full rounded-full border border-border bg-surface py-3 pl-11 pr-4 outline-none focus:border-primary"
        />
      </label>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Veg or non-veg">
          <button className={chip(!filters.veg)} aria-pressed={!filters.veg} onClick={() => set("diet", undefined)}>All</button>
          <button className={chip(filters.veg === "veg")} aria-pressed={filters.veg === "veg"} onClick={() => set("diet", "veg")}>Veg</button>
          <button className={chip(filters.veg === "non_veg")} aria-pressed={filters.veg === "non_veg"} onClick={() => set("diet", "non_veg")}>Non-veg</button>
          <span className="mx-1 w-px bg-border" aria-hidden />
          <button className={chip(!!filters.jainOnly)} aria-pressed={!!filters.jainOnly} onClick={() => set("jain", filters.jainOnly ? undefined : "1")}>Jain</button>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Meal">
          {MEAL_TYPES.map((m) => (
            <button key={m} className={chip(filters.mealType === m)} aria-pressed={filters.mealType === m} onClick={() => set("meal", filters.mealType === m ? undefined : m)}>
              {MEAL_TYPE_LABELS[m]}
            </button>
          ))}
          <span className="mx-1 w-px bg-border" aria-hidden />
          {TIMES.map((t) => (
            <button key={t} className={chip(filters.maxMinutes === t)} aria-pressed={filters.maxMinutes === t} onClick={() => set("time", filters.maxMinutes === t ? undefined : String(t))}>
              ≤ {t} min
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Health">
          {HEALTH_TAGS.map((t) => (
            <button key={t} className={chip(filters.healthTag === t)} aria-pressed={filters.healthTag === t} title={HEALTH_TAG_RULES[t].rule} onClick={() => set("tag", filters.healthTag === t ? undefined : t)}>
              {HEALTH_TAG_RULES[t].label}
            </button>
          ))}
          <select
            aria-label="Cuisine"
            value={filters.cuisine ?? ""}
            onChange={(e) => set("cuisine", e.target.value || undefined)}
            className="rounded-full bg-surface px-3 py-1.5 text-sm ring-1 ring-border"
          >
            <option value="">All cuisines</option>
            {CUISINES.map((c) => <option key={c} value={c}>{CUISINE_LABELS[c]}</option>)}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-text-muted">
        <p aria-live="polite">
          {recipes.length} {recipes.length === 1 ? "recipe" : "recipes"}
          {hiddenForUser > 0 && ` · ${hiddenForUser} hidden based on your diet and allergies`}
        </p>
        {anyFilter && <button className="font-semibold text-primary" onClick={() => router.replace(pathname, { scroll: false })}>Clear filters</button>}
      </div>

      {recipes.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((r) => <li key={r.slug}><RecipeCard recipe={r} /></li>)}
        </ul>
      ) : (
        <p className="rounded-lg bg-surface-muted p-8 text-center text-text-muted">
          {hiddenForUser > 0
            ? "Every matching recipe is hidden for your safety: either it doesn’t fit your diet or allergies, or our team hasn’t finished reviewing its allergen information yet. Reviewed recipes will appear here automatically."
            : "No recipes match these filters yet. We’re adding more every week."}
        </p>
      )}
    </div>
  );
}
