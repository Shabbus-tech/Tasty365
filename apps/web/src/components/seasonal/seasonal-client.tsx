"use client";

import { useState } from "react";
import { CalendarHeart, Leaf } from "lucide-react";
import { SEASONS, checkSuitability, festivalRecipes, formatDay, seasonFor, seasonalRecipes, upcomingFestivals, type Festival, type Recipe } from "@tasty365/core";
import { RECIPES } from "@tasty365/content";
import { RecipeCard } from "@/components/recipe/recipe-card";
import { constraintsFor } from "@/lib/account-hooks";
import { useAccount } from "@/lib/use-account";
import { useToday } from "./use-today";

export const festivalDate = (f: Festival) =>
  `${f.approximate ? "around " : ""}${formatDay(f.date)}${f.endDate ? ` – ${formatDay(f.endDate)}` : ""}`;

export function SeasonalClient() {
  const today = useToday();
  const { state } = useAccount();
  const user = constraintsFor(state);
  const [showAll, setShowAll] = useState<Record<string, boolean>>({});
  if (!today) return <div className="h-96 animate-pulse rounded-3xl bg-accent-soft" aria-busy="true" />;

  const safe = (r: Recipe) => !user || checkSuitability(r, user).ok;
  const season = seasonFor(today);
  const s = SEASONS[season];
  const seasonal = seasonalRecipes(RECIPES.filter(safe), season);
  const festivals = upcomingFestivals(today, 120);
  const limit = (key: string) => (showAll[key] ? 24 : 6);
  const more = (key: string, total: number) =>
    total > 6 && (
      <button type="button" onClick={() => setShowAll({ ...showAll, [key]: !showAll[key] })} className="text-sm font-semibold text-primary">
        {showAll[key] ? "Show fewer" : `Show more (${Math.min(total, 24)})`}
      </button>
    );

  return (
    <div className="space-y-10">
      <section aria-labelledby="season" className="space-y-4">
        <div className="space-y-2 rounded-3xl bg-gradient-to-br from-secondary-soft via-surface to-accent-soft p-6 ring-1 ring-border">
          <h2 id="season" className="flex items-center gap-2 text-2xl font-bold">
            <Leaf className="text-fresh" aria-hidden /> In season now: {s.label} <span className="text-base font-normal text-text-muted">({s.months})</span>
          </h2>
          <p className="text-text-muted">{s.note}</p>
          <p className="text-xs text-text-subtle">A general guide — seasons and markets vary across India.</p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {seasonal.slice(0, limit("season")).map((m) => (
            <li key={m.recipe.slug}>
              <RecipeCard recipe={m.recipe} eyebrow={`In season: ${m.produce.slice(0, 3).join(", ")}`} />
            </li>
          ))}
        </ul>
        {more("season", seasonal.length)}
      </section>

      <section aria-labelledby="festivals" className="space-y-6">
        <h2 id="festivals" className="flex items-center gap-2 text-2xl font-bold">
          <CalendarHeart className="text-accent-text" aria-hidden /> Coming up
        </h2>
        {festivals.length === 0 && <p className="text-text-muted">No festivals in our calendar for the next few months.</p>}
        {festivals.map((f) => {
          const recipes = festivalRecipes(RECIPES, f).filter(safe);
          return (
            <article key={f.id} aria-labelledby={`f-${f.id}`} className="space-y-3">
              <div>
                <h3 id={`f-${f.id}`} className="text-xl font-semibold">{f.name}</h3>
                <p className="text-sm text-text-muted">
                  <time dateTime={f.date}>{festivalDate(f)}</time> · {f.idea}
                </p>
              </div>
              {recipes.length ? (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {recipes.slice(0, limit(f.id)).map((r) => (
                    <li key={r.slug}><RecipeCard recipe={r} /></li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-text-muted">No suggestions that match your preferences yet.</p>
              )}
              {more(f.id, recipes.length)}
            </article>
          );
        })}
        <p className="text-xs text-text-subtle">
          Festival dates are from published 2026–27 calendars. Lunar festivals (marked “around”) can differ by a day by region or moon sighting. Suggestions are
          everyday recipes that suit the occasion — we don&rsquo;t have festival sweets yet.
        </p>
      </section>
    </div>
  );
}
