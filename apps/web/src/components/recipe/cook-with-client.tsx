"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { AISLE_LABELS, cookWith, isPantryStaple, type Aisle } from "@tasty365/core";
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
  const setHave = (ids: string[]) => router.replace(`${pathname}${ids.length ? `?have=${ids.join(",")}` : ""}`, { scroll: false });
  const toggle = (id: string) => setHave(have.includes(id) ? have.filter((x) => x !== id) : [...have, id]);

  const user = constraintsFor(state);
  const matches = useMemo(() => cookWith(RECIPES, have, user), [have, state]); // eslint-disable-line react-hooks/exhaustive-deps
  const query = q.trim().toLowerCase();
  const shown = query
    ? PICKABLE.filter((i) => `${i.name} ${i.hindi ?? ""} ${(i.aliases ?? []).join(" ")}`.toLowerCase().includes(query))
    : PICKABLE.filter((i) => POPULAR.includes(i.id));

  const chip = (active: boolean) =>
    `inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition-colors ${active ? "bg-primary text-on-primary ring-primary" : "bg-surface ring-border hover:ring-secondary"}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
      <section aria-labelledby="pick" className="space-y-4">
        <h2 id="pick" className="text-lg font-semibold">Your ingredients</h2>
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
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: lauki, paneer, chicken…" className="w-full rounded-full border border-border bg-surface py-3 pl-11 pr-4 outline-none focus:border-primary" />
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
              <details key={g} className="rounded-lg bg-surface-muted p-3">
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
        <h2 id="results" className="text-lg font-semibold" aria-live="polite">
          {have.length ? `${matches.length} ${matches.length === 1 ? "recipe" : "recipes"} you can make` : "Pick a few ingredients to start"}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
