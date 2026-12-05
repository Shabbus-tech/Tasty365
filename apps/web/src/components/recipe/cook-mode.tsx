"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Flag, Star, UtensilsCrossed, X } from "lucide-react";
import { logCooked } from "@tasty365/api";
import { EQUIPMENT_NEED_EMOJI, EQUIPMENT_NEED_LABELS, deriveEquipment, shortIngredientName, stepIngredients, type EquipmentNeed, type Recipe } from "@tasty365/core";
import { getRecipe } from "@tasty365/content";
import { Button, Notice } from "@/components/ui";
import { StepTimer } from "./step-timer";
import { StepBody } from "./method-steps";
import { Pic } from "./ingredient-pic";
import { ServingsProvider, useServings } from "./servings";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/use-account";

/** Keeps the screen on while cooking, where the browser supports it. */
function useWakeLock() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
    const acquire = () => nav.wakeLock?.request("screen").then((l) => (lock = l)).catch(() => {});
    acquire();
    const onVisible = () => document.visibilityState === "visible" && acquire();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      lock?.release().catch(() => {});
    };
  }, []);
}

export function CookMode({ slug }: { slug: string }) {
  const recipe = getRecipe(slug) as Recipe;
  return (
    <ServingsProvider recipe={recipe}>
      <Cooking recipe={recipe} />
    </ServingsProvider>
  );
}

function Cooking({ recipe }: { recipe: Recipe }) {
  const slug = recipe.slug;
  const [step, setStep] = useState(-1); // -1 = prepare to cook, total = finished
  useWakeLock();
  const total = recipe.steps.length;
  const uses = useMemo(() => stepIngredients(recipe.steps, recipe.ingredients), [recipe]);
  const done = step === total;
  const go = useCallback((n: number) => setStep(Math.max(-1, Math.min(total, n))), [total]);

  // ← and → switch steps, unless you're typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement | null)?.closest("input[type=text], textarea")) return;
      if (e.key === "ArrowRight") setStep((s) => Math.min(total, s + 1));
      if (e.key === "ArrowLeft") setStep((s) => Math.max(-1, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-5xl flex-col gap-6">
      <header className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <Link href={`/recipes/${slug}`} aria-label="Back to recipe" className="rounded-xl p-2 text-text-muted hover:bg-surface-muted">
            <ArrowLeft aria-hidden />
          </Link>
          <div className="min-w-0">
            <p className="text-sm text-text-muted">Cooking</p>
            <h1 className="font-display truncate text-2xl text-text">{recipe.title}</h1>
          </div>
        </div>
        <Link href={`/recipes/${slug}`} aria-label="Exit cooking mode" className="rounded-xl p-2 text-text-muted hover:bg-surface-muted">
          <X aria-hidden />
        </Link>
      </header>

      <StepBar total={total} step={step} onPick={go} />

      <div className="flex-1" aria-live="polite">
        {step === -1 && <Prepare recipe={recipe} />}
        {step >= 0 && !done && (
          <section className="grid gap-8 md:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="space-y-4">
              <p className="text-sm font-semibold text-primary">Step {step + 1} of {total}</p>
              <StepBody recipe={recipe} index={step} uses={uses[step]!} large showTime={false} showIngredients={false} />
            </div>
            <StepSide recipe={recipe} index={step} uses={uses[step]!} />
          </section>
        )}
        {done && <Finished slug={slug} />}
      </div>

      {!done && (
        <footer className="sticky bottom-[calc(3.625rem+env(safe-area-inset-bottom))] flex items-center gap-3 bg-background py-3 md:bottom-0">
          <Button variant="secondary" className="flex-1" disabled={step === -1} onClick={() => go(step - 1)}>
            <ChevronLeft size={18} aria-hidden /> Back
          </Button>
          <p className="hidden text-xs text-text-subtle lg:block">Tip: use the ← → keys</p>
          <Button className="flex-[2]" onClick={() => go(step + 1)}>
            {step === -1 ? "Start" : step === total - 1 ? "Finish" : "Next step"} <ChevronRight size={18} aria-hidden />
          </Button>
        </footer>
      )}
    </div>
  );
}

/** Segments for prepare, each step and done; filled up to where you are, and each one jumps there. */
function StepBar({ total, step, onPick }: { total: number; step: number; onPick: (n: number) => void }) {
  const parts = [-1, ...Array.from({ length: total }, (_, i) => i), total];
  return (
    <nav aria-label="Steps" className="flex gap-1 overflow-x-auto rounded-2xl">
      {parts.map((n) => {
        const label = n === -1 ? "Prepare to cook" : n === total ? "All done" : `Step ${n + 1}`;
        const active = n <= step;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onPick(n)}
            aria-label={`Go to: ${label}`}
            aria-current={n === step ? "step" : undefined}
            className={`flex h-12 min-w-10 flex-1 items-center justify-center text-sm font-bold transition-colors first:rounded-l-2xl last:rounded-r-2xl ${
              active ? "bg-primary text-on-primary" : "bg-surface-muted text-text-muted hover:bg-border"
            } ${n === step ? "ring-2 ring-inset ring-primary-pressed" : ""}`}
          >
            {n === -1 ? <Flag size={18} aria-hidden /> : n === total ? <UtensilsCrossed size={18} aria-hidden /> : n + 1}
          </button>
        );
      })}
    </nav>
  );
}

/** Everything to get out before you start: ingredients (tick them off) and equipment. */
function Prepare({ recipe }: { recipe: Recipe }) {
  const { amount, servings, setServings } = useServings(recipe);
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-section text-3xl text-text">Prepare to cook</h2>
        <div className="flex items-center gap-2" role="group" aria-label="Servings">
          <Button variant="secondary" className="!min-h-9 !px-3" aria-label="Fewer servings" disabled={servings <= 1} onClick={() => setServings(servings - 1)}>−</Button>
          <span className="min-w-24 text-center text-sm font-medium" aria-live="polite">{servings} {servings === 1 ? "serving" : "servings"}</span>
          <Button variant="secondary" className="!min-h-9 !px-3" aria-label="More servings" disabled={servings >= 12} onClick={() => setServings(servings + 1)}>+</Button>
        </div>
      </div>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="space-y-3">
          <h3 className="font-section text-xl">Ingredients</h3>
          <ul className="space-y-2">
            {recipe.ingredients.map((l, i) => (
              <li key={i}>
                <label className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2.5 ring-1 ring-border has-[:checked]:opacity-60">
                  <input type="checkbox" className="h-5 w-5 accent-[var(--t-color-primary)]" />
                  <Pic ingredient={l.ingredient} />
                  <span>
                    <span className="font-semibold tabular-nums">{amount(l)}</span> {l.name}
                    {l.note && <span className="block text-sm text-text-muted">{l.note}</span>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
        <Equipment needs={recipe.equipment.uses} />
      </div>
    </section>
  );
}

function Equipment({ needs, title = "Equipment" }: { needs: readonly EquipmentNeed[]; title?: string }) {
  if (needs.length === 0) return null;
  return (
    <div className="space-y-3">
      <h3 className="font-section text-xl">{title}</h3>
      <ul className="space-y-2">
        {needs.map((n) => (
          <li key={n} className="flex items-center gap-3">
            <Pic emoji={EQUIPMENT_NEED_EMOJI[n]} />
            <span className="font-medium">{EQUIPMENT_NEED_LABELS[n]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Beside the step: just the ingredients it uses (with amounts), its equipment and its timer. */
function StepSide({ recipe, index, uses }: { recipe: Recipe; index: number; uses: number[] }) {
  const { amount } = useServings(recipe);
  const step = recipe.steps[index]!;
  const needs = deriveEquipment([step]).uses;
  return (
    <aside aria-label="For this step" className="space-y-6 md:border-l md:border-border md:pl-6">
      {uses.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-section text-xl">Ingredients</h3>
          <ul className="space-y-2">
            {uses.map((i) => {
              const l = recipe.ingredients[i]!;
              return (
                <li key={i} className="flex items-center gap-3">
                  <Pic ingredient={l.ingredient} />
                  <span>
                    <span className="font-semibold tabular-nums">{amount(l)}</span> {shortIngredientName(l.name)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <Equipment needs={needs} />
      {step.minutes && <StepTimer key={index} minutes={step.minutes} />}
    </aside>
  );
}

function Finished({ slug }: { slug: string }) {
  const { state } = useAccount();
  const [rating, setRating] = useState<number | undefined>();
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setStatus("saving");
    const r = await logCooked(getSupabase()!, slug, rating);
    if (r.ok) setStatus("saved");
    else {
      setStatus("idle");
      setError(r.error);
    }
  }

  return (
    <section className="space-y-5 text-center">
      <p className="text-5xl" aria-hidden>🎉</p>
      <h2 className="text-2xl font-bold">Enjoy your meal!</h2>
      {state.status === "signed_in" ? (
        status === "saved" ? (
          <Notice>Added to your cooking history. Nice work! <Link href="/journey" className="font-semibold underline">See your journey</Link></Notice>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-center gap-1" role="radiogroup" aria-label="Rate this recipe">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  onClick={() => setRating(n)}
                  className="p-1 text-accent"
                >
                  <Star size={32} fill={rating && n <= rating ? "currentColor" : "none"} aria-hidden />
                </button>
              ))}
            </div>
            {error && <Notice tone="error">{error}</Notice>}
            <Button onClick={save} disabled={status === "saving"}>
              {status === "saving" ? "Saving…" : "I cooked this"}
            </Button>
          </div>
        )
      ) : (
        <p className="text-text-muted">
          <Link className="font-semibold text-primary underline" href={`/login?next=/recipes/${slug}/cook`}>Sign in</Link> to keep track of what you cook.
        </p>
      )}
      <Link href={`/recipes/${slug}`} className="inline-block text-sm font-semibold text-primary">Back to recipe</Link>
    </section>
  );
}
