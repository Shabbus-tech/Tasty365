"use client";

import Image from "next/image";
import Link from "next/link";
import { ChefHat, Clock, RefreshCw, Users } from "lucide-react";
import { photoFor } from "@tasty365/content";
import { DIET_LABELS, HEALTH_TAG_RULES, balanceScore, plateOrder, type PickSlot, type Recipe } from "@tasty365/core";
import { SaveButton } from "@/components/recipe/save-button";
import { VegMark } from "@/components/recipe/veg-mark";
import { useTodayPicks } from "@/lib/recommendations";
import { useAccount } from "@/lib/use-account";

const LABELS: Record<PickSlot, string> = { veg: "Veg pick", nonVeg: "Non-veg pick", breakfast: "Breakfast" };
const DIFFICULTY: Record<Recipe["difficulty"], string> = { easy: "Easy", medium: "Medium", hard: "Takes effort" };

/** Current hour in India time (picks follow the India date, whatever the device clock zone). */
const indiaHour = () => Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Kolkata" }).format(new Date()));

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
      <div className="space-y-3" aria-busy="true">
        <div className="h-72 animate-pulse rounded-3xl bg-accent-soft" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-28 animate-pulse rounded-2xl bg-accent-soft" />
          <div className="h-28 animate-pulse rounded-2xl bg-accent-soft" />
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
      <p className="rounded-2xl bg-accent-soft p-6 text-text-muted">
        No recipes match your preferences yet. <Link href="/profile" className="font-semibold text-primary">Review preferences</Link>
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
    <div className="space-y-4">
      <article className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent-light/45 via-accent-soft to-surface shadow-sm ring-1 ring-accent-light/50" aria-labelledby="plate-title">
        <div className="grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <Link href={`/recipes/${r.slug}`} tabIndex={-1} aria-hidden className="block">
            <Photo recipe={r} sizes="(min-width: 768px) 560px, 100vw" className="aspect-[16/10] h-full md:aspect-auto md:min-h-80" />
          </Link>
          <div className="flex flex-col gap-3 p-5 md:p-7">
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-on-primary">{LABELS[hero.slot]}</span>
              <SaveButton slug={r.slug} title={r.title} compact />
            </div>
            <h3 id="plate-title" className="flex items-start gap-2 text-2xl font-bold leading-tight md:text-3xl">
              <VegMark diet={r.diet} size={18} />
              <Link href={`/recipes/${r.slug}`} className="hover:underline">{r.title}</Link>
            </h3>
            <ul className="flex flex-wrap gap-2 text-xs" aria-label="Tags">
              <li className="rounded-full bg-surface px-2.5 py-1 ring-1 ring-border">{DIET_LABELS[r.diet]}</li>
              {r.jainFriendly && <li className="rounded-full bg-surface px-2.5 py-1 ring-1 ring-border">Jain-friendly</li>}
              {tag && <li className="rounded-full bg-secondary-soft px-2.5 py-1 font-semibold text-primary">{HEALTH_TAG_RULES[tag].label}</li>}
            </ul>
            <dl className="grid grid-cols-3 gap-2 text-sm">
              <div className="flex items-center gap-1.5"><Clock size={16} className="text-text-muted" aria-hidden /><dt className="sr-only">Time</dt><dd>{r.totalMinutes} min</dd></div>
              <div className="flex items-center gap-1.5"><Users size={16} className="text-text-muted" aria-hidden /><dt className="sr-only">Serves</dt><dd>Serves {r.servings}</dd></div>
              <div className="flex items-center gap-1.5"><ChefHat size={16} className="text-text-muted" aria-hidden /><dt className="sr-only">Difficulty</dt><dd>{DIFFICULTY[r.difficulty]}</dd></div>
            </dl>
            <dl className="grid grid-cols-3 gap-2 rounded-2xl bg-surface/80 p-3 text-center ring-1 ring-border">
              <div><dt className="text-[11px] text-text-muted">Calories</dt><dd className="text-lg font-bold text-primary">{n.kcal}</dd></div>
              <div><dt className="text-[11px] text-text-muted">Protein</dt><dd className="text-lg font-bold text-primary">{n.protein} g</dd></div>
              <div><dt className="text-[11px] text-text-muted">Balance</dt><dd className="text-lg font-bold text-primary">{balance.score}<span className="text-xs font-normal text-text-muted">/10</span></dd></div>
            </dl>
            <p className="text-[11px] text-text-subtle">Per serving · estimated from ingredients</p>
            {why ? (
              <p className="rounded-xl bg-surface/80 px-3 py-2 text-sm">
                <span className="font-semibold">Why this recipe? </span>
                <span className="text-text-muted">{why}</span>
              </p>
            ) : (
              <p className="text-sm text-text-muted">
                Today&rsquo;s pick for everyone. <Link href="/profile" className="font-semibold text-primary">Set your preferences</Link> for picks chosen for you.
              </p>
            )}
            <div className="mt-auto flex flex-wrap gap-2 pt-1">
              <Link href={`/recipes/${r.slug}/cook`} className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-pressed">Start cooking</Link>
              <Link href={`/recipes/${r.slug}`} className="inline-flex min-h-11 items-center rounded-full bg-surface px-5 text-sm font-semibold text-primary ring-1 ring-border hover:bg-surface-muted">View recipe</Link>
              {today.mode === "personal" && (
                <button onClick={() => today.refresh(hero.slot)} aria-label={`Show something else instead of ${r.title}`} className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-primary hover:bg-surface">
                  <RefreshCw size={14} aria-hidden /> Something else
                </button>
              )}
            </div>
          </div>
        </div>
      </article>

      {alternatives.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-text-muted">Or try</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {alternatives.slice(0, 2).map(({ slot, recipe, reasons }) => (
              <li key={slot} className="flex items-center gap-3 rounded-2xl bg-accent-soft p-3 ring-1 ring-accent-light/40">
                <Photo recipe={recipe} sizes="80px" className="h-20 w-20 shrink-0 rounded-full ring-2 ring-surface" />
                <div className="min-w-0 flex-1 space-y-1">
                  <span className="inline-block rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-on-primary">{LABELS[slot]}</span>
                  <h4 className="truncate font-bold">
                    <Link href={`/recipes/${recipe.slug}`} className="hover:underline">{recipe.title}</Link>
                  </h4>
                  <p className="text-xs text-text-muted">
                    {recipe.totalMinutes} min · {recipe.nutrition.perServing.kcal} kcal
                    {today.mode === "personal" && reasons[0] ? ` · ${reasons[0]}` : ""}
                  </p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <SaveButton slug={recipe.slug} title={recipe.title} compact />
                  {today.mode === "personal" && (
                    <button onClick={() => today.refresh(slot)} aria-label={`Show something else instead of ${recipe.title}`} className="rounded-full p-1.5 text-primary hover:bg-surface">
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
