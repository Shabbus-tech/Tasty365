"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Star, X } from "lucide-react";
import { logCooked } from "@tasty365/api";
import { formatAmount, stepIngredients, type Recipe } from "@tasty365/core";
import { getRecipe } from "@tasty365/content";
import { Button, Notice } from "@/components/ui";
import { StepTimer } from "./step-timer";
import { StepBody } from "./method-steps";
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
  const [step, setStep] = useState(-1); // -1 = ingredients checklist
  useWakeLock();
  const total = recipe.steps.length;
  const uses = useMemo(() => stepIngredients(recipe.steps, recipe.ingredients), [recipe]);
  const done = step === total;

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col gap-6">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-text-muted">Cooking</p>
          <h1 className="text-2xl text-text">{recipe.title}</h1>
        </div>
        <Link href={`/recipes/${slug}`} aria-label="Exit cooking mode" className="rounded-xl p-2 text-text-muted hover:bg-surface-muted">
          <X aria-hidden />
        </Link>
      </header>

      <div className="h-2 overflow-hidden rounded-full bg-surface-muted" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.max(0, step)}>
        <div className="h-full bg-primary transition-all" style={{ width: `${(Math.max(0, step) / total) * 100}%` }} />
      </div>

      <div className="flex-1" aria-live="polite">
        {step === -1 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-bold">Get your ingredients ready</h2>
            <ul className="space-y-2">
              {recipe.ingredients.map((l, i) => (
                <li key={i}>
                  <label className="flex items-center gap-3 rounded-xl bg-surface px-4 py-3 ring-1 ring-border">
                    <input type="checkbox" className="h-5 w-5 accent-[var(--t-color-primary)]" />
                    <span className="font-semibold tabular-nums">{formatAmount(l, recipe.servings, recipe.servings)}</span>
                    <span>{l.name}{l.note ? `, ${l.note}` : ""}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        )}
        {step >= 0 && !done && (
          <section className="space-y-4">
            <p className="text-sm font-semibold text-primary">Step {step + 1} of {total}</p>
            <StepBody recipe={recipe} index={step} uses={uses[step]!} large showTime={false} />
            {recipe.steps[step]!.minutes && <StepTimer key={step} minutes={recipe.steps[step]!.minutes!} />}
          </section>
        )}
        {done && <Finished slug={slug} />}
      </div>

      {!done && (
        <footer className="sticky bottom-[calc(3.625rem+env(safe-area-inset-bottom))] flex gap-3 bg-background py-3 md:bottom-0">
          <Button variant="secondary" className="flex-1" disabled={step === -1} onClick={() => setStep(step - 1)}>
            Back
          </Button>
          <Button className="flex-[2]" onClick={() => setStep(step + 1)}>
            {step === -1 ? "Start" : step === total - 1 ? "Finish" : "Next step"}
          </Button>
        </footer>
      )}
    </div>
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
