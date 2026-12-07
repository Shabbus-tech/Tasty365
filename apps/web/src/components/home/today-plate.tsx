"use client";

import Image from "next/image";
import Link from "next/link";
import { ChefHat, Clock, RefreshCw, Users } from "lucide-react";
import { photoFor } from "@tasty365/content";
import { DIET_LABELS, HEALTH_TAG_RULES, balanceScore, indiaHour, plateOrder, type PickSlot, type Recipe } from "@tasty365/core";
import { SaveButton } from "@/components/recipe/save-button";
import { Tilt } from "@/components/tilt";
import { RAISED } from "@/components/ui";
import { VegMark } from "@/components/recipe/veg-mark";
import { useTodayPicks } from "@/lib/recommendations";
import { useAccount } from "@/lib/use-account";

const LABELS: Record<PickSlot, string> = { veg: "Veg pick", nonVeg: "Non-veg pick", breakfast: "Breakfast" };
const DIFFICULTY: Record<Recipe["difficulty"], string> = { easy: "Easy", medium: "Medium", hard: "Takes effort" };

/** Current hour in India time (picks follow the India date, whatever the device clock zone). */

interface Pick {
  slot: PickSlot;
  recipe: Recipe;
  reasons: string[];
}

function Photo({ recipe, sizes, className }: { recipe: Recipe; sizes: string; className: string }) {
  const photo = photoFor(recipe.slug);
  return (
    <span className={`relative block overflow-hidden bg-surface ${className}`}>
      {photo ? (
        <Image src={photo.path} alt="" fill sizes={sizes} className="object-cover" />
      ) : (
        <span aria-hidden className="flex h-full items-center justify-center text-6xl">{recipe.emoji}</span>
      )}
    </span>
  );
}

/** The signature daily recipe: one hero pick with a reason, plus two alternatives. */
export function TodayPlate() {
  const today = useTodayPicks();
  const { state } = useAccount();
  if (today.mode === "loading") {
    return (
      <div className="grid gap-6 md:grid-cols-[1.25fr_1fr]" aria-busy="true">
        <div className="aspect-[4/3] animate-pulse rounded-3xl bg-surface-muted" />
        <div className="space-y-3 py-4">
          <div className="h-4 w-24 animate-pulse rounded-full bg-surface-muted" />
          <div className="h-10 w-3/4 animate-pulse rounded-full bg-surface-muted" />
          <div className="h-24 animate-pulse rounded-2xl bg-surface-muted" />
        </div>
      </div>
    );
  }
  const diet = state.status === "signed_in" ? (state.profile?.diet as Parameters<typeof plateOrder>[1]) : null;
  const picks: Pick[] = plateOrder(indiaHour(), diet).flatMap((slot) => {
    const p = today.picks[slot];
    if (!p) return [];
    return [{ slot, recipe: ("recipe" in p ? p.recipe : p) as Recipe, reasons: "reasons" in p ? p.reasons : [] }];
  });
  if (!picks.length) {
    return (
      <p className="rounded-3xl bg-surface-muted p-8 text-text-muted">
        No recipes match your preferences yet. <Link href="/profile" className="font-semibold text-text underline">Review preferences</Link>
      </p>
    );
  }
  const [hero, ...alternatives] = picks as [Pick, ...Pick[]];
  const r = hero.recipe;
  const n = r.nutrition.perServing;
  const balance = balanceScore(r.nutrition, r.addedSugarG);
  const tag = r.healthTags.find((t) => t !== "lighter_portion" && t !== "lower_saturated_fat");
  const why =
    today.mode === "personal"
      ? hero.reasons.length
        ? hero.reasons.slice(0, 2).join(" · ")
        : "Something different from what you’ve had lately"
      : null;

  return (
    <div className="space-y-8">
      <article className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[1.25fr_1fr] md:items-center md:gap-10" aria-labelledby="plate-title">
        <Link href={`/recipes/${r.slug}`} tabIndex={-1} aria-hidden className="group block">
          <Tilt className="rounded-3xl" max={5}>
            <Photo recipe={r} sizes="(min-width: 768px) 640px, 100vw" className="aspect-[4/3] rounded-3xl" />
            <span className="tilt-pop absolute bottom-4 left-4 rounded-full bg-surface/90 px-3 py-1.5 text-xs font-semibold text-text shadow-md">
              {r.totalMinutes} min · {n.kcal} kcal
            </span>
          </Tilt>
        </Link>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-text">{LABELS[hero.slot]}</span>
            <SaveButton slug={r.slug} title={r.title} compact />
          </div>
          <h3 id="plate-title" className="flex items-start gap-2.5 font-display text-3xl leading-tight text-text md:text-[40px]">
            <span className="pt-2 md:pt-3"><VegMark diet={r.diet} size={16} /></span>
            <Link href={`/recipes/${r.slug}`} className="hover:underline hover:decoration-1 hover:underline-offset-4">{r.title}</Link>
          </h3>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-text-muted" aria-label="Tags">
            <li>{DIET_LABELS[r.diet]}</li>
            {r.jainFriendly && <li>· Jain-friendly</li>}
            {tag && <li>· {HEALTH_TAG_RULES[tag].label}</li>}
          </ul>
          <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-text">
            <div className="flex items-center gap-1.5"><Clock size={16} className="text-text-subtle" aria-hidden /><dt className="sr-only">Time</dt><dd>{r.totalMinutes} min</dd></div>
            <div className="flex items-center gap-1.5"><Users size={16} className="text-text-subtle" aria-hidden /><dt className="sr-only">Serves</dt><dd>Serves {r.servings}</dd></div>
            <div className="flex items-center gap-1.5"><ChefHat size={16} className="text-text-subtle" aria-hidden /><dt className="sr-only">Difficulty</dt><dd>{DIFFICULTY[r.difficulty]}</dd></div>
          </dl>
          <dl className="grid grid-cols-3 divide-x divide-border rounded-2xl bg-surface-muted py-4 text-center">
            <div><dt className="text-xs text-text-muted">Calories</dt><dd className="mt-0.5 text-xl font-semibold">{n.kcal}</dd></div>
            <div><dt className="text-xs text-text-muted">Protein</dt><dd className="mt-0.5 text-xl font-semibold">{n.protein} g</dd></div>
            <div><dt className="text-xs text-text-muted">Balance</dt><dd className="mt-0.5 text-xl font-semibold">{balance.score}<span className="text-xs font-normal text-text-muted">/10</span></dd></div>
          </dl>
          <p className="-mt-2 text-[11px] text-text-subtle">Per serving · estimated from ingredients</p>
          {why ? (
            <p className="text-sm">
              <span className="font-semibold">Why this recipe? </span>
              <span className="text-text-muted">{why}</span>
            </p>
          ) : (
            <p className="text-sm text-text-muted">
              Today&rsquo;s pick for everyone. <Link href="/profile" className="font-semibold text-text underline underline-offset-2">Set your preferences</Link> for picks chosen for you.
            </p>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            <Link href={`/recipes/${r.slug}/cook`} className={`inline-flex min-h-12 items-center rounded-full bg-primary px-6 text-sm font-semibold text-on-primary hover:bg-primary-pressed ${RAISED}`}>Start cooking</Link>
            <Link href={`/recipes/${r.slug}`} className={`inline-flex min-h-12 items-center rounded-full bg-surface px-6 text-sm font-semibold text-text ring-1 ring-border hover:bg-surface-muted ${RAISED}`}>View recipe</Link>
            {today.mode === "personal" && (
              <button onClick={() => today.refresh(hero.slot)} aria-label={`Show something else instead of ${r.title}`} className="inline-flex min-h-12 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-text hover:bg-surface-muted">
                <RefreshCw size={14} aria-hidden /> Something else
              </button>
            )}
          </div>
        </div>
      </article>

      {alternatives.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-text-subtle">Or try</h3>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
            {alternatives.slice(0, 2).map(({ slot, recipe, reasons }) => (
              <li key={slot} className="press-3d flex items-center gap-4 rounded-2xl bg-surface p-2 pr-3 shadow-sm ring-1 ring-border hover:bg-surface-muted hover:shadow-md">
                <Photo recipe={recipe} sizes="96px" className="h-20 w-20 shrink-0 rounded-xl shadow-sm md:h-24 md:w-24" />
                <div className="min-w-0 flex-1 space-y-1">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-accent-text">{LABELS[slot]}</span>
                  <h4 className="truncate font-semibold">
                    <Link href={`/recipes/${recipe.slug}`} className="hover:underline">{recipe.title}</Link>
                  </h4>
                  <p className="truncate text-xs text-text-subtle">
                    {recipe.totalMinutes} min · {recipe.nutrition.perServing.kcal} kcal
                    {today.mode === "personal" && reasons[0] ? ` · ${reasons[0]}` : ""}
                  </p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <SaveButton slug={recipe.slug} title={recipe.title} compact />
                  {today.mode === "personal" && (
                    <button onClick={() => today.refresh(slot)} aria-label={`Show something else instead of ${recipe.title}`} className="rounded-full p-1.5 text-text hover:bg-surface">
                      <RefreshCw size={14} aria-hidden />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
