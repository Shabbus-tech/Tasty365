"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveMyProfile } from "@tasty365/api";
import {
  ALLERGEN_LABELS,
  ALLERGENS,
  BUDGET_BANDS,
  brand,
  BUDGET_LABELS,
  COOKING_TIME_LABELS,
  COOKING_TIME_PREFERENCES,
  CUISINE_LABELS,
  CUISINES,
  DEFAULT_PROFILE,
  GOAL_LABELS,
  GOALS,
  ONBOARDING_STEPS,
  USER_DIET_LABELS,
  USER_DIETS,
  profileFromRow,
  splitList,
  validateStep,
  type Profile,
  type ProfileRow,
} from "@tasty365/core";
import { Button, Choice, Notice } from "@/components/ui";
import { track } from "@/lib/analytics";
import { getSupabase } from "@/lib/supabase";

const toggle = <T,>(xs: T[], x: T) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);

export function OnboardingFlow({ existing, mode }: { existing: ProfileRow | null; mode: "onboarding" | "edit" }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Profile>(() => (existing ? profileFromRow(existing) : DEFAULT_PROFILE));
  const [customAllergyText, setCustomAllergyText] = useState(draft.customAllergies.join(", "));
  const [dislikedText, setDislikedText] = useState(draft.dislikedIngredients.join(", "));
  const [index, setIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const step = ONBOARDING_STEPS[index]!;
  const isLast = index === ONBOARDING_STEPS.length - 1;
  const set = (patch: Partial<Profile>) => {
    setError(null);
    setDraft((d) => ({ ...d, ...patch }));
  };

  const current = (): Profile => ({
    ...draft,
    customAllergies: splitList(customAllergyText),
    dislikedIngredients: splitList(dislikedText),
  });

  async function next() {
    const value = current();
    const problem = validateStep(step.key, value);
    if (problem) return setError(problem);
    setError(null);
    if (!isLast) return setIndex(index + 1);
    setBusy(true);
    const r = await saveMyProfile(getSupabase()!, value, { completeOnboarding: true });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    if (mode === "onboarding") track({ name: "onboarding_completed" });
    router.replace(mode === "edit" ? "/profile" : "/");
  }

  const hasAllergies = draft.allergies.length > 0 || splitList(customAllergyText).length > 0;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-medium text-text-muted">
          Step {index + 1} of {ONBOARDING_STEPS.length}
        </p>
        <div
          className="h-2 overflow-hidden rounded-full bg-surface-muted"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={ONBOARDING_STEPS.length}
          aria-valuenow={index + 1}
        >
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((index + 1) / ONBOARDING_STEPS.length) * 100}%` }} />
        </div>
      </div>

      {mode === "onboarding" && index === 0 && (
        <p className="rounded-lg bg-secondary-soft px-4 py-3 text-primary">
          <strong>Welcome to {brand.name}! 🎉</strong> Let&rsquo;s set up your kitchen — it takes about a minute, and you can change
          anything later.
        </p>
      )}

      <h1 className="text-3xl font-bold tracking-tight">{step.title}</h1>

      {step.key === "diet" && (
        <label className="block max-w-sm space-y-2">
          <span className="text-sm font-medium">What should we call you? (optional)</span>
          <input
            value={draft.displayName ?? ""}
            onChange={(e) => set({ displayName: e.target.value || null })}
            maxLength={60}
            autoComplete="given-name"
            placeholder="First name"
            className="w-full rounded-md border border-border bg-surface px-4 py-3 outline-none focus:border-primary"
          />
        </label>
      )}

      {step.key === "diet" && (
        <div role="radiogroup" aria-label="Diet" className="grid gap-3 sm:grid-cols-2">
          {USER_DIETS.map((d) => (
            <Choice key={d} selected={draft.diet === d} onToggle={() => set({ diet: d })} {...USER_DIET_LABELS[d]} />
          ))}
        </div>
      )}

      {step.key === "allergies" && (
        <div className="space-y-5">
          <p className="text-text-muted">We’ll never show you recipes containing these. Skip if none.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {ALLERGENS.map((a) => (
              <Choice key={a} multi selected={draft.allergies.includes(a)} onToggle={() => set({ allergies: toggle(draft.allergies, a) })} label={ALLERGEN_LABELS[a]} />
            ))}
          </div>
          <label className="block space-y-2">
            <span className="text-sm font-medium">Other allergies (comma separated)</span>
            <input
              value={customAllergyText}
              onChange={(e) => setCustomAllergyText(e.target.value)}
              placeholder="e.g. mustard, coconut"
              className="w-full rounded-md border border-border bg-surface px-4 py-3 outline-none focus:border-primary"
            />
            <span className="block text-xs text-text-subtle">
              We can’t check these automatically yet, so we’ll remind you to check ingredients.
            </span>
          </label>
          {hasAllergies && (
            <label className="flex items-start gap-3 rounded-lg bg-surface-muted p-4">
              <input
                type="checkbox"
                className="mt-1 h-5 w-5 accent-[var(--t-color-primary)]"
                checked={draft.allergyDataConsent}
                onChange={(e) => set({ allergyDataConsent: e.target.checked })}
              />
              <span className="text-sm">
                I agree to <strong>{brand.name} storing my allergy information</strong> to filter recipes for me. I can remove it at
                any time in my profile.
              </span>
            </label>
          )}
        </div>
      )}

      {step.key === "cuisines" && (
        <div className="space-y-3">
          <p className="text-text-muted">Pick as many as you like — optional.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {CUISINES.map((c) => (
              <Choice key={c} multi selected={draft.cuisines.includes(c)} onToggle={() => set({ cuisines: toggle(draft.cuisines, c) })} label={CUISINE_LABELS[c]} />
            ))}
          </div>
        </div>
      )}

      {step.key === "goals" && (
        <div className="space-y-3">
          <p className="text-text-muted">This shapes your daily picks — optional.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {GOALS.map((g) => (
              <Choice key={g} multi selected={draft.goals.includes(g)} onToggle={() => set({ goals: toggle(draft.goals, g) })} label={GOAL_LABELS[g]} />
            ))}
          </div>
        </div>
      )}

      {step.key === "household" && (
        <div className="space-y-6">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">How many people do you usually cook for?</legend>
            <div className="flex items-center gap-4">
              <Button type="button" variant="secondary" aria-label="Fewer people" onClick={() => set({ householdSize: Math.max(1, draft.householdSize - 1) })}>
                −
              </Button>
              <span className="w-8 text-center text-2xl font-semibold" aria-live="polite">
                {draft.householdSize}
              </span>
              <Button type="button" variant="secondary" aria-label="More people" onClick={() => set({ householdSize: Math.min(20, draft.householdSize + 1) })}>
                +
              </Button>
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Time to cook on a typical day</legend>
            <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
              {COOKING_TIME_PREFERENCES.map((t) => (
                <Choice key={t} selected={draft.cookingTime === t} onToggle={() => set({ cookingTime: t })} label={COOKING_TIME_LABELS[t]} />
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Budget</legend>
            <div role="radiogroup" className="grid gap-3 sm:grid-cols-3">
              {BUDGET_BANDS.map((b) => (
                <Choice key={b} selected={draft.budget === b} onToggle={() => set({ budget: b })} {...BUDGET_LABELS[b]} />
              ))}
            </div>
          </fieldset>
          <label className="block space-y-2">
            <span className="text-sm font-medium">Ingredients you don’t like (optional, comma separated)</span>
            <input
              value={dislikedText}
              onChange={(e) => setDislikedText(e.target.value)}
              placeholder="e.g. karela, baingan"
              className="w-full rounded-md border border-border bg-surface px-4 py-3 outline-none focus:border-primary"
            />
          </label>
        </div>
      )}

      {error && <Notice tone="error">{error}</Notice>}

      <div className="flex items-center justify-between gap-3 border-t border-border pt-6">
        <Button type="button" variant="ghost" disabled={index === 0 || busy} onClick={() => { setError(null); setIndex(index - 1); }}>
          Back
        </Button>
        <Button type="button" onClick={next} disabled={busy}>
          {busy ? "Saving…" : isLast ? (mode === "edit" ? "Save preferences" : "Finish") : "Continue"}
        </Button>
      </div>
      <p className="text-xs text-text-subtle">
        {brand.name} offers general cooking guidance, not medical or dietary advice.
      </p>
    </div>
  );
}
