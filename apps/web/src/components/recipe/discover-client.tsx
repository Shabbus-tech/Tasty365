"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Lock, Search } from "lucide-react";
import {
  CUISINE_LABELS,
  CUISINES,
  HEALTH_TAG_RULES,
  HEALTH_TAGS,
  MEAL_TYPE_LABELS,
  MEAL_TYPES,
  NON_VEG_PROTEINS,
  SMART_COLLECTIONS,
  SMART_COLLECTION_KEYS,
  DIFFICULTIES,
  type Difficulty,
  type SmartCollection,
  NON_VEG_PROTEIN_LABELS,
  type NonVegProtein,
  discoverRecipes,
  DISH_TYPES,
  type DishType,
  hasFeature,
  type Cuisine,
  type HealthTag,
  type MealType,
  type RecipeFilters,
  ALLERGY_FILTER_NOTE,
} from "@tasty365/core";
import { RECIPES } from "@tasty365/content";
import { constraintsFor } from "@/lib/account-hooks";
import { useAccount } from "@/lib/use-account";
import { Paywall } from "@/components/premium/paywall";
import { useEntitlement } from "@/lib/use-entitlement";
import { RecipeCard } from "./recipe-card";

const TIMES = [15, 30, 60] as const;
const oneOf = <T extends string>(values: readonly T[], v: string | null): T | undefined =>
  v && (values as readonly string[]).includes(v) ? (v as T) : undefined;

/** Filters live in the URL so results can be shared and survive reloads. */
function readFilters(p: URLSearchParams): RecipeFilters {
  const time = Number(p.get("time"));
  return {
    query: p.get("q") ?? undefined,
    veg: oneOf(["veg", "vegan", "non_veg"] as const, p.get("diet")),
    mealType: oneOf<MealType>(MEAL_TYPES, p.get("meal")),
    cuisine: oneOf<Cuisine>(CUISINES, p.get("cuisine")),
    collection: oneOf<SmartCollection>(SMART_COLLECTION_KEYS, p.get("col")),
    difficulty: oneOf<Difficulty>(DIFFICULTIES, p.get("level")),
    maxMinutes: TIMES.includes(time as (typeof TIMES)[number]) ? time : undefined,
    healthTag: oneOf<HealthTag>(HEALTH_TAGS, p.get("tag")),
    jainOnly: p.get("jain") === "1" || undefined,
    dishType: oneOf<DishType>(DISH_TYPES, p.get("type")),
    // The egg/chicken/… sub-filter only applies under Non-veg.
    protein: p.get("diet") === "non_veg" ? oneOf<NonVegProtein>(NON_VEG_PROTEINS, p.get("meat")) : undefined,
  };
}


/** How many recipes each non-veg group has (groups with none yet are shown as coming soon). */
const PROTEIN_COUNTS = Object.fromEntries(NON_VEG_PROTEINS.map((p) => [p, RECIPES.filter((r) => r.proteins.includes(p)).length])) as Record<NonVegProtein, number>;

/** Dish-type collections offered as quick chips. */
const COLLECTIONS: [DishType, string][] = [
  ["salad", "🥗 Salads"],
  ["soup", "🍲 Soups"],
];
export function DiscoverClient() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { state } = useAccount();
  const { loading: entLoading, entitlement } = useEntitlement();
  const nutritionFilters = hasFeature("nutrition_filters", entitlement);
  const [paywall, setPaywall] = useState(false);
  const requested = readFilters(new URLSearchParams(params.toString()));
  // Nutrition-goal filters are Premium; for free users the tag is ignored (and explained).
  const filters = nutritionFilters ? requested : { ...requested, healthTag: undefined };
  const lockedTag = !entLoading && !nutritionFilters && requested.healthTag;
  const user = constraintsFor(state);
  const { recipes, hiddenForUser } = useMemo(() => discoverRecipes(RECIPES, filters, user), [params, state, nutritionFilters]); // eslint-disable-line react-hooks/exhaustive-deps

  // The address bar updates a moment after router.replace, so remember the newest
  // filters ourselves: quick taps and typing would otherwise overwrite each other.
  const pending = useRef<string | null>(null);
  useEffect(() => {
    pending.current = null;
  }, [params]);
  const set = (key: string, value: string | undefined) => {
    const p = new URLSearchParams(pending.current ?? window.location.search);
    if (value) p.set(key, value);
    else p.delete(key);
    pending.current = p.toString();
    router.replace(`${pathname}${p.size ? `?${p}` : ""}`, { scroll: false });
  };
  const chip = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition-colors ${active ? "bg-primary text-on-primary ring-primary" : "bg-surface text-text ring-border hover:ring-secondary"}`;
  const anyFilter = [...params.keys()].length > 0;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Discover</h1>
        <p className="text-text-muted">Healthy recipes from India and around the world, with honest, calculated nutrition.</p>
      </header>

      <label className="relative block">
        <span className="sr-only">Search recipes</span>
        <Search size={18} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-subtle" />
        <input
          type="search"
          defaultValue={filters.query}
          onChange={(e) => set("q", e.target.value.trim() || undefined)}
          placeholder="Search dal, paneer, salad, chicken…"
          className="w-full rounded-full border border-border bg-surface py-3 pl-11 pr-4 outline-none focus:border-primary"
        />
      </label>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Veg or non-veg">
          <button className={chip(!filters.veg)} aria-pressed={!filters.veg} onClick={() => { set("meat", undefined); set("diet", undefined); }}>All</button>
          <button className={chip(filters.veg === "veg")} aria-pressed={filters.veg === "veg"} onClick={() => { set("meat", undefined); set("diet", "veg"); }}>Veg</button>
          <button className={chip(filters.veg === "vegan")} aria-pressed={filters.veg === "vegan"} onClick={() => { set("meat", undefined); set("diet", "vegan"); }}>Vegan</button>
          <button className={chip(filters.veg === "non_veg")} aria-pressed={filters.veg === "non_veg"} onClick={() => set("diet", "non_veg")}>Non-veg</button>
          <span className="mx-1 w-px bg-border" aria-hidden />
          <button className={chip(!!filters.jainOnly)} aria-pressed={!!filters.jainOnly} onClick={() => set("jain", filters.jainOnly ? undefined : "1")}>Jain</button>
          <span className="mx-1 w-px bg-border" aria-hidden />
          {COLLECTIONS.map(([t, label]) => (
            <button key={t} className={chip(filters.dishType === t)} aria-pressed={filters.dishType === t} onClick={() => set("type", filters.dishType === t ? undefined : t)}>
              {label}
            </button>
          ))}
        </div>
        {filters.veg === "non_veg" && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-muted p-2" role="group" aria-label="Non-veg type">
            <button className={chip(!filters.protein)} aria-pressed={!filters.protein} onClick={() => set("meat", undefined)}>
              All non-veg
            </button>
            {NON_VEG_PROTEINS.map((p) =>
              PROTEIN_COUNTS[p] > 0 ? (
                <button key={p} className={chip(filters.protein === p)} aria-pressed={filters.protein === p} onClick={() => set("meat", filters.protein === p ? undefined : p)}>
                  {NON_VEG_PROTEIN_LABELS[p]}
                </button>
              ) : (
                <span key={p} className="rounded-full px-3 py-1.5 text-sm text-text-subtle ring-1 ring-border" title={`${NON_VEG_PROTEIN_LABELS[p]} recipes are coming soon`}>
                  {NON_VEG_PROTEIN_LABELS[p]} · soon
                </span>
              ),
            )}
          </div>
        )}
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
        <div className="flex flex-wrap gap-2" role="group" aria-label="Collections">
          {SMART_COLLECTION_KEYS.map((c) => (
            <button
              key={c}
              className={chip(filters.collection === c)}
              aria-pressed={filters.collection === c}
              title={SMART_COLLECTIONS[c].hint}
              onClick={() => set("col", filters.collection === c ? undefined : c)}
            >
              {SMART_COLLECTIONS[c].label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Health">
          {HEALTH_TAGS.map((t) => (
            <button
              key={t}
              className={chip(filters.healthTag === t)}
              aria-pressed={filters.healthTag === t}
              title={HEALTH_TAG_RULES[t].rule}
              onClick={() => (nutritionFilters ? set("tag", filters.healthTag === t ? undefined : t) : setPaywall(true))}
            >
              {!nutritionFilters && <Lock size={12} aria-label="Premium" className="mr-1 inline" />}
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
          <select
            aria-label="Difficulty"
            value={filters.difficulty ?? ""}
            onChange={(e) => set("level", e.target.value || undefined)}
            className="rounded-full bg-surface px-3 py-1.5 text-sm ring-1 ring-border"
          >
            <option value="">Any difficulty</option>
            {DIFFICULTIES.map((d) => <option key={d} value={d}>{d[0]!.toUpperCase() + d.slice(1)}</option>)}
          </select>
        </div>
      </div>

      {lockedTag && (
        <p className="rounded-md bg-accent-soft px-4 py-3 text-sm text-accent-text">
          Filtering by “{HEALTH_TAG_RULES[lockedTag].label}” is a Premium feature — showing all recipes instead.{" "}
          <button className="font-semibold underline" onClick={() => setPaywall(true)}>See Premium</button>
        </p>
      )}
      {paywall && <Paywall reason="nutrition_filters" onClose={() => setPaywall(false)} />}

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-text-muted">
        <p aria-live="polite">
          {recipes.length} {recipes.length === 1 ? "recipe" : "recipes"}
          {hiddenForUser > 0 && ` · ${hiddenForUser} hidden based on your diet and allergies`}
        </p>
        {user && (user.allergies.length > 0 || user.hasCustomAllergies) && <p className="w-full text-xs text-text-subtle">{ALLERGY_FILTER_NOTE}</p>}
        {anyFilter && (
          <button
            className="font-semibold text-primary"
            onClick={() => {
              pending.current = "";
              router.replace(pathname, { scroll: false });
            }}
          >
            Clear filters
          </button>
        )}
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
