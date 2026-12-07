"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { AISLE_LABELS, COOK_WITH_TIMES, MEAL_TYPES, MEAL_TYPE_LABELS, cookWith, isPantryStaple, type Aisle, type MealType } from "@tasty365/core";
import { INGREDIENTS, RECIPES } from "@tasty365/content";
import { constraintsFor } from "@/lib/account-hooks";
import { useAccount } from "@/lib/use-account";
import { RecipeCard } from "./recipe-card";

/** Ingredients worth picking: everything except pantry staples (salt, spices, oils, water). */
const PICKABLE = [...INGREDIENTS.values()]
  .filter((i) => !isPantryStaple({ aisle: i.aisle, ingredient: i.id }))
  .sort((a, b) => a.name.localeCompare(b.name));
const GROUPS: Aisle[] = ["vegetables", "grains_pulses", "dairy_eggs", "meat_fish", "oils_nuts"];
const POPULAR = ["onion", "tomato", "potato", "egg", "paneer", "chicken_breast", "spinach", "rice", "moong_dal", "chickpeas", "curd", "capsicum"];

export function CookWithClient() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { state } = useAccount();
  const [q, setQ] = useState("");
  const have = useMemo(() => (params.get("have") ?? "").split(",").filter((id) => INGREDIENTS.has(id)), [params]);
  const time = Number(params.get("time")) || undefined;
  const maxMinutes = COOK_WITH_TIMES.find((t) => t === time);
  const mealParam = params.get("meal");
  const mealType = MEAL_TYPES.find((m) => m === mealParam);
  /** The newest query we asked for; quick taps build on it, not on a URL that hasn't caught up yet. */
  const pending = useRef<string | null>(null);
  useEffect(() => {
    pending.current = null;
  }, [params]);
  const latest = () => {
    const p = new URLSearchParams(pending.current ?? params.toString());
    const t = Number(p.get("time")) || undefined;
    return {
      have: (p.get("have") ?? "").split(",").filter((id) => INGREDIENTS.has(id)),
      time: COOK_WITH_TIMES.find((x) => x === t),
      meal: MEAL_TYPES.find((m) => m === p.get("meal")),
    };
  };
  /** Keeps ingredients and filters in the URL so the search can be shared or revisited. */
  const go = (change: { have?: string[]; time?: number; meal?: MealType }) => {
    const next = { ...latest(), ...change };
    const q = new URLSearchParams();
    if (next.have?.length) q.set("have", next.have.join(","));
    if (next.time) q.set("time", String(next.time));
    if (next.meal) q.set("meal", next.meal);
    const qs = q.toString().replaceAll("%2C", ",");
    pending.current = qs;
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  };
  const setHave = (ids: string[]) => go({ have: ids });
  const toggle = (id: string) => {
    const cur = latest().have;
    setHave(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  };

  const user = constraintsFor(state);
  const matches = useMemo(() => cookWith(RECIPES, have, user, { maxMinutes, mealType }), [have, state, maxMinutes, mealType]); // eslint-disable-line react-hooks/exhaustive-deps
  const query = q.trim().toLowerCase();
  const shown = query
    ? PICKABLE.filter((i) => `${i.name} ${i.hindi ?? ""} ${(i.aliases ?? []).join(" ")}`.toLowerCase().includes(query))
    : PICKABLE.filter((i) => POPULAR.includes(i.id));

  const chip = (active: boolean) =>
    `inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition-colors ${active ? "bg-primary text-on-primary ring-primary" : "bg-surface ring-border hover:ring-text-subtle"}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
      <section aria-labelledby="pick" className="space-y-4">
        <h2 id="pick" className="text-lg font-bold">Your ingredients</h2>
        {have.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Selected ingredients">
            {have.map((id) => (
              <li key={id}>
                <button type="button" onClick={() => toggle(id)} className={chip(true)} aria-label={`Remove ${INGREDIENTS.get(id)!.name}`}>
                  {INGREDIENTS.get(id)!.name} <X size={14} aria-hidden />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => setHave([])} className="px-2 py-1.5 text-sm font-semibold text-primary">Clear all</button>
            </li>
          </ul>
        )}
        <label className="relative block">
          <span className="sr-only">Search ingredients</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-subtle" size={18} aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: lauki, paneer, chicken…" className="w-full rounded-full border border-border bg-surface py-3 pl-11 pr-4 outline-none focus:border-text" />
        </label>
        {query ? (
          <ul className="flex flex-wrap gap-2" aria-label="Matching ingredients">
            {shown.map((i) => (
              <li key={i.id}><button type="button" aria-pressed={have.includes(i.id)} onClick={() => toggle(i.id)} className={chip(have.includes(i.id))}>{i.name}</button></li>
            ))}
            {!shown.length && <li className="text-sm text-text-muted">No ingredient matches “{q}”.</li>}
          </ul>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-text-muted">Popular</h3>
              <ul className="flex flex-wrap gap-2">
                {shown.map((i) => (
                  <li key={i.id}><button type="button" aria-pressed={have.includes(i.id)} onClick={() => toggle(i.id)} className={chip(have.includes(i.id))}>{i.name}</button></li>
                ))}
              </ul>
            </div>
            {GROUPS.map((g) => (
              <details key={g} className="rounded-2xl bg-surface-muted p-3">
                <summary className="cursor-pointer text-sm font-semibold">{AISLE_LABELS[g as keyof typeof AISLE_LABELS]}</summary>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {PICKABLE.filter((i) => i.aisle === g).map((i) => (
                    <li key={i.id}><button type="button" aria-pressed={have.includes(i.id)} onClick={() => toggle(i.id)} className={chip(have.includes(i.id))}>{i.name}</button></li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="results" className="space-y-4">
        <h2 id="results" className="text-lg font-bold" aria-live="polite">
          {have.length ? `${matches.length} ${matches.length === 1 ? "recipe" : "recipes"} you can make` : "Pick a few ingredients to start"}
        </h2>
        <div className="flex flex-wrap gap-3">
          <label className="text-sm font-medium">
            <span className="mr-2">Ready in</span>
            <select value={maxMinutes ?? ""} onChange={(e) => go({ time: Number(e.target.value) || undefined })} className="rounded-full border border-border bg-surface px-3 py-1.5">
              <option value="">Any time</option>
              {COOK_WITH_TIMES.map((t) => (
                <option key={t} value={t}>{t} min or less</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            <span className="mr-2">Meal</span>
            <select value={mealType ?? ""} onChange={(e) => go({ meal: (e.target.value || undefined) as MealType | undefined })} className="rounded-full border border-border bg-surface px-3 py-1.5">
              <option value="">Any meal</option>
              {MEAL_TYPES.map((m) => (
                <option key={m} value={m}>{MEAL_TYPE_LABELS[m]}</option>
              ))}
            </select>
          </label>
        </div>
        {have.length > 0 && !matches.length && (maxMinutes || mealType) && (
          <p className="text-sm text-text-muted">Nothing matches these filters — try “Any time” or “Any meal”.</p>
        )}
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:gap-x-6">
          {matches.slice(0, 30).map((m) => (
            <li key={m.recipe.slug}>
              <RecipeCard
                recipe={m.recipe}
                eyebrow={`You have ${m.have.length} of ${m.have.length + m.missing.length}${m.missing.length ? ` · need ${m.missing.slice(0, 2).join(", ")}${m.missing.length > 2 ? "…" : ""}` : " ✓"}`}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
