"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Lock, Search, SlidersHorizontal, X } from "lucide-react";
import {
  answerFromRecipes,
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
  RECIPE_PAGE_SIZE,
  RECIPE_SORTS,
  RECIPE_SORT_KEYS,
  type RecipeSort,
  sortRecipes,
  hasAnyAllergies,
  hiddenNote,
} from "@tasty365/core";
import { ASK_INGREDIENTS, RECIPES, RECIPE_ADDED_ORDER } from "@tasty365/content";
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
    dishType: oneOf<DishType>(DISH_TYPES, p.get("type")),
    // The egg/chicken/… sub-filter only applies under Non-veg.
    protein: p.get("diet") === "non_veg" ? oneOf<NonVegProtein>(NON_VEG_PROTEINS, p.get("meat")) : undefined,
  };
}


/** How many recipes each non-veg group has (groups with none yet are shown as coming soon). */
const PROTEIN_COUNTS = Object.fromEntries(NON_VEG_PROTEINS.map((p) => [p, RECIPES.filter((r) => r.proteins.includes(p)).length])) as Record<NonVegProtein, number>;

/** Dish-type collections offered as quick chips. */
const COLLECTIONS: [DishType, string][] = [
  ["salad", "Salads"],
  ["soup", "Soups"],
  ["smoothie", "Smoothies"],
  ["breakfast", "Breakfast dishes"],
  ["curry", "Curries"],
  ["dal", "Dals"],
  ["rice", "Rice"],
  ["dessert", "Desserts"],
];

/** URL keys that live in the Filters panel (rather than the quick-chip row). */
const PANEL_KEYS = ["meal", "time", "col", "tag", "cuisine", "level"] as const;

function PanelSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-subtle">{title}</h2>
      {children}
    </div>
  );
}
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
  const sort: RecipeSort = oneOf<RecipeSort>(RECIPE_SORT_KEYS, params.get("sort")) ?? "az";
  const { recipes, hiddenForUser } = useMemo(() => {
    const r = discoverRecipes(RECIPES, filters, user);
    return { ...r, recipes: sortRecipes(r.recipes, sort, RECIPE_ADDED_ORDER) };
  }, [params, state, nutritionFilters]); // eslint-disable-line react-hooks/exhaustive-deps

  // "Load more": back to the first page whenever the filters or sort change.
  const listKey = params.toString();
  const [page, setPage] = useState({ key: listKey, shown: RECIPE_PAGE_SIZE });
  const shown = page.key === listKey ? page.shown : RECIPE_PAGE_SIZE;
  const visible = recipes.slice(0, shown);
  const firstNew = useRef<HTMLLIElement | null>(null);
  const [focusFrom, setFocusFrom] = useState<number | null>(null);
  useEffect(() => {
    if (focusFrom !== null) firstNew.current?.querySelector("a")?.focus();
  }, [focusFrom]);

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
    `inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors ${active ? "bg-primary text-on-primary" : "bg-surface-muted text-text hover:bg-secondary-soft"}`;
  const anyFilter = [...params.keys()].some((k) => k !== "sort");
  const panelCount = PANEL_KEYS.filter((k) => params.has(k)).length;
  const [panelOpen, setPanelOpen] = useState(panelCount > 0);
  const select = "h-10 rounded-full bg-surface px-4 text-sm ring-1 ring-border";
  const clearAll = () => {
    const keep = sort === "az" ? "" : `sort=${sort}`;
    pending.current = keep;
    router.replace(keep ? `${pathname}?${keep}` : pathname, { scroll: false });
  };
  // Every active filter as a removable chip (the URL is the source of truth).
  const removeFilter = (key: string) => {
    if (key === "diet") set("meat", undefined);
    set(key, undefined);
  };
  const active: { key: string; label: string }[] = [];
  if (filters.query) active.push({ key: "q", label: `“${filters.query}”` });
  if (filters.veg) active.push({ key: "diet", label: { veg: "Veg", vegan: "Vegan", non_veg: "Non-veg" }[filters.veg] });
  if (filters.protein) active.push({ key: "meat", label: NON_VEG_PROTEIN_LABELS[filters.protein] });
  if (filters.dishType) active.push({ key: "type", label: COLLECTIONS.find(([t]) => t === filters.dishType)?.[1] ?? filters.dishType });
  if (filters.mealType) active.push({ key: "meal", label: MEAL_TYPE_LABELS[filters.mealType] });
  if (filters.maxMinutes) active.push({ key: "time", label: `≤ ${filters.maxMinutes} min` });
  if (filters.collection) active.push({ key: "col", label: SMART_COLLECTIONS[filters.collection].label });
  if (filters.healthTag) active.push({ key: "tag", label: HEALTH_TAG_RULES[filters.healthTag].label });
  if (filters.cuisine) active.push({ key: "cuisine", label: CUISINE_LABELS[filters.cuisine] });
  if (filters.difficulty) active.push({ key: "level", label: filters.difficulty[0]!.toUpperCase() + filters.difficulty.slice(1) });
  // Only for a lone search that found nothing: read it as a question, like Ask does.
  const fallback = !recipes.length && filters.query && active.length === 1 ? answerFromRecipes(filters.query, RECIPES, ASK_INGREDIENTS, user) : null;
  const understood = fallback && fallback.recipes.length && fallback.intent.understood.length ? fallback : null;
  const activeChips = active.length > 0 && (
    <ul className="flex flex-wrap gap-2" aria-label="Active filters">
      {active.map((a) => (
        <li key={a.key}>
          <button
            type="button"
            onClick={() => removeFilter(a.key)}
            aria-label={`Remove filter: ${a.label}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-secondary-soft px-3 text-[13px] font-medium text-text hover:bg-surface-muted"
          >
            {a.label} <X size={13} aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="space-y-6">
      <header className="space-y-2 pt-2">
        <h1 className="text-4xl text-text md:text-5xl">Discover</h1>
        <p className="text-text-muted md:text-lg">Healthy recipes from India and around the world, with honest, calculated nutrition.</p>
      </header>

      <label className="relative block max-w-2xl">
        <span className="sr-only">Search recipes</span>
        <Search size={20} aria-hidden className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-text-subtle" />
        <input
          type="search"
          defaultValue={filters.query}
          onChange={(e) => set("q", e.target.value.trim() || undefined)}
          placeholder="Search dal, paneer, salad, chicken…"
          className="h-13 w-full rounded-full bg-surface-muted pl-13 pr-5 outline-none ring-1 ring-transparent transition focus:bg-surface focus:ring-text"
        />
      </label>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-expanded={panelOpen}
            aria-controls="discover-filters"
            onClick={() => setPanelOpen((o) => !o)}
            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition-colors ${panelOpen || panelCount ? "bg-surface text-text ring-text" : "bg-surface text-text ring-border hover:ring-text-subtle"}`}
          >
            <SlidersHorizontal size={16} aria-hidden /> Filters
            {panelCount > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] text-on-primary">{panelCount}</span>}
          </button>
          <span className="h-6 w-px shrink-0 bg-border" aria-hidden />
          <div className="no-scrollbar -mr-4 flex gap-2 overflow-x-auto pr-4 md:mr-0 md:flex-wrap md:pr-0" role="group" aria-label="Veg or non-veg">
            <button className={chip(!filters.veg)} aria-pressed={!filters.veg} onClick={() => { set("meat", undefined); set("diet", undefined); }}>All</button>
            <button className={chip(filters.veg === "veg")} aria-pressed={filters.veg === "veg"} onClick={() => { set("meat", undefined); set("diet", "veg"); }}>Veg</button>
            <button className={chip(filters.veg === "vegan")} aria-pressed={filters.veg === "vegan"} onClick={() => { set("meat", undefined); set("diet", "vegan"); }}>Vegan</button>
            <button className={chip(filters.veg === "non_veg")} aria-pressed={filters.veg === "non_veg"} onClick={() => set("diet", "non_veg")}>Non-veg</button>
            {COLLECTIONS.map(([t, label]) => (
              <button key={t} className={chip(filters.dishType === t)} aria-pressed={filters.dishType === t} onClick={() => set("type", filters.dishType === t ? undefined : t)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {filters.veg === "non_veg" && (
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto" role="group" aria-label="Non-veg type">
            <button className={chip(!filters.protein)} aria-pressed={!filters.protein} onClick={() => set("meat", undefined)}>
              All non-veg
            </button>
            {NON_VEG_PROTEINS.map((p) =>
              PROTEIN_COUNTS[p] > 0 ? (
                <button key={p} className={chip(filters.protein === p)} aria-pressed={filters.protein === p} onClick={() => set("meat", filters.protein === p ? undefined : p)}>
                  {NON_VEG_PROTEIN_LABELS[p]}
                </button>
              ) : (
                <span key={p} className="inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm text-text-subtle ring-1 ring-border" title={`${NON_VEG_PROTEIN_LABELS[p]} recipes are coming soon`}>
                  {NON_VEG_PROTEIN_LABELS[p]} · soon
                </span>
              ),
            )}
          </div>
        )}

        {panelOpen && (
          <div id="discover-filters" className="grid gap-6 rounded-3xl bg-surface-muted p-5 md:grid-cols-2 md:p-7">
            <PanelSection title="Meal & time">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Meal">
                {MEAL_TYPES.map((m) => (
                  <button key={m} className={chip(filters.mealType === m).replace("bg-surface-muted", "bg-surface")} aria-pressed={filters.mealType === m} onClick={() => set("meal", filters.mealType === m ? undefined : m)}>
                    {MEAL_TYPE_LABELS[m]}
                  </button>
                ))}
                {TIMES.map((t) => (
                  <button key={t} className={chip(filters.maxMinutes === t).replace("bg-surface-muted", "bg-surface")} aria-pressed={filters.maxMinutes === t} onClick={() => set("time", filters.maxMinutes === t ? undefined : String(t))}>
                    ≤ {t} min
                  </button>
                ))}
              </div>
            </PanelSection>
            <PanelSection title="Collections">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Collections">
                {SMART_COLLECTION_KEYS.map((c) => (
                  <button
                    key={c}
                    className={chip(filters.collection === c).replace("bg-surface-muted", "bg-surface")}
                    aria-pressed={filters.collection === c}
                    title={SMART_COLLECTIONS[c].hint}
                    onClick={() => set("col", filters.collection === c ? undefined : c)}
                  >
                    {SMART_COLLECTIONS[c].label}
                  </button>
                ))}
              </div>
            </PanelSection>
            <PanelSection title="Health goals">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Health">
                {HEALTH_TAGS.map((t) => (
                  <button
                    key={t}
                    className={chip(filters.healthTag === t).replace("bg-surface-muted", "bg-surface")}
                    aria-pressed={filters.healthTag === t}
                    title={HEALTH_TAG_RULES[t].rule}
                    onClick={() => (nutritionFilters ? set("tag", filters.healthTag === t ? undefined : t) : setPaywall(true))}
                  >
                    {!nutritionFilters && <Lock size={12} aria-label="Premium" className="mr-1.5 inline" />}
                    {HEALTH_TAG_RULES[t].label}
                  </button>
                ))}
              </div>
            </PanelSection>
            <PanelSection title="Cuisine & difficulty">
              <div className="flex flex-wrap gap-2">
                <select aria-label="Cuisine" value={filters.cuisine ?? ""} onChange={(e) => set("cuisine", e.target.value || undefined)} className={select}>
                  <option value="">All cuisines</option>
                  {CUISINES.map((c) => <option key={c} value={c}>{CUISINE_LABELS[c]}</option>)}
                </select>
                <select aria-label="Difficulty" value={filters.difficulty ?? ""} onChange={(e) => set("level", e.target.value || undefined)} className={select}>
                  <option value="">Any difficulty</option>
                  {DIFFICULTIES.map((d) => <option key={d} value={d}>{d[0]!.toUpperCase() + d.slice(1)}</option>)}
                </select>
              </div>
            </PanelSection>
          </div>
        )}
      </div>

      {lockedTag && (
        <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent-text">
          Filtering by “{HEALTH_TAG_RULES[lockedTag].label}” is a Premium feature — showing all recipes instead.{" "}
          <button className="font-semibold underline" onClick={() => setPaywall(true)}>See Premium</button>
        </p>
      )}
      {paywall && <Paywall reason="nutrition_filters" onClose={() => setPaywall(false)} />}

      <div className="space-y-3 border-t border-border pt-5 text-sm text-text-muted">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite">
            {/* With the question fallback below, "0 recipes" would contradict the results it shows. */}
            {understood
              ? hiddenForUser > 0 && hiddenNote(hiddenForUser, user)
              : `${recipes.length} ${recipes.length === 1 ? "recipe" : "recipes"}${hiddenForUser > 0 ? ` · ${hiddenNote(hiddenForUser, user)}` : ""}`}
          </p>
          <div className="flex items-center gap-3">
            {anyFilter && (
              <button className="inline-flex items-center gap-1 font-semibold text-text hover:underline" onClick={clearAll}>
                <X size={14} aria-hidden /> Clear filters
              </button>
            )}
            <label className="inline-flex items-center gap-2">
              <span>Sort</span>
              <select value={sort} onChange={(e) => set("sort", e.target.value === "az" ? undefined : e.target.value)} className="h-9 rounded-full bg-surface px-3 text-sm text-text ring-1 ring-border">
                {RECIPE_SORT_KEYS.map((k) => <option key={k} value={k}>{RECIPE_SORTS[k]}</option>)}
              </select>
            </label>
          </div>
        </div>
        {activeChips}
        {hasAnyAllergies(user) && <p className="text-xs text-text-subtle">{ALLERGY_FILTER_NOTE}</p>}
      </div>

      {recipes.length ? (
        <>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
            {visible.map((r, i) => (
              <li key={r.slug} ref={i === focusFrom ? firstNew : undefined}>
                <RecipeCard recipe={r} />
              </li>
            ))}
          </ul>
          {recipes.length > shown && (
            <div className="flex flex-col items-center gap-2 pt-2">
              <p className="text-sm text-text-subtle">
                Showing {shown} of {recipes.length}
              </p>
              <button
                type="button"
                onClick={() => {
                  setFocusFrom(shown);
                  setPage({ key: listKey, shown: shown + RECIPE_PAGE_SIZE });
                }}
                className="inline-flex min-h-11 items-center rounded-full bg-surface px-6 text-sm font-semibold text-text ring-1 ring-border hover:ring-text-subtle"
              >
                Load more recipes
              </button>
            </div>
          )}
        </>
      ) : understood ? (
        // A question typed into search ("quick veg dinner under 30 minutes"): no recipe contains
        // every word, so answer it the way Ask does instead of showing nothing.
        <section aria-labelledby="understood-heading" className="space-y-5">
          <div className="space-y-2">
            <h2 id="understood-heading" className="font-display text-xl text-text">No recipe contains all those words — here&rsquo;s what we found</h2>
            <ul aria-label="Understood as" className="flex flex-wrap gap-2 text-sm">
              {understood.intent.understood.map((u) => (
                <li key={u} className="rounded-full bg-secondary-soft px-3 py-1 font-medium text-text">{u}</li>
              ))}
            </ul>
            <p className="text-text-muted">{understood.message}</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3">
            {understood.recipes.map(({ recipe }) => (
              <li key={recipe.slug}>
                <RecipeCard recipe={recipe} />
              </li>
            ))}
          </ul>
          <Link href={`/ask?q=${encodeURIComponent(filters.query!)}`} className="inline-flex min-h-11 items-center rounded-full bg-surface px-5 text-sm font-semibold text-text ring-1 ring-border">
            Open in Ask
          </Link>
        </section>
      ) : (
        <div className="space-y-4 rounded-3xl bg-surface-muted p-8 text-center text-text-muted md:p-10">
          <h2 className="font-display text-xl text-text">No recipes match</h2>
          <p className="mx-auto max-w-xl">
            {hiddenForUser > 0
              ? "Every matching recipe is hidden for your safety: either it doesn’t fit your diet or allergies, or our team hasn’t finished reviewing its allergen information yet. Reviewed recipes will appear here automatically."
              : active.length > 1
                ? "Try removing a filter:"
                : "We’re adding more recipes every week."}
          </p>
          {active.length > 1 && <div className="flex justify-center">{activeChips}</div>}
          <div className="flex flex-wrap justify-center gap-3">
            {anyFilter && (
              <button type="button" onClick={clearAll} className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary">
                Clear all filters
              </button>
            )}
            <Link href="/what-can-i-cook" className="inline-flex min-h-11 items-center rounded-full bg-surface px-5 text-sm font-semibold text-text ring-1 ring-border">
              Cook with what you have
            </Link>
            <Link href={filters.query ? `/ask?q=${encodeURIComponent(filters.query)}` : "/ask"} className="inline-flex min-h-11 items-center rounded-full bg-surface px-5 text-sm font-semibold text-text ring-1 ring-border">
              Ask in your own words
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
