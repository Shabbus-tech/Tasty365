"use client";

import { reloadAccount } from "@/lib/use-account";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { saveMyProfile } from "@tasty365/api";
import {
  ALLERGEN_LABELS,
  ALLERGENS,
  ALLERGY_DISCLAIMER,
  BUDGET_BANDS,
  brand,
  BUDGET_LABELS,
  COOKING_SKILL_LABELS,
  COOKING_SKILLS,
  COOKING_TIME_LABELS,
  COOKING_TIME_PREFERENCES,
  CUISINE_LABELS,
  CUISINES,
  DEFAULT_PROFILE,
  EQUIPMENT_LABELS,
  FOOD_FOCUS_HINTS,
  FOOD_FOCUS_LABELS,
  FOOD_FOCUS_NOTE,
  FOOD_FOCUSES,
  GOAL_HINTS,
  GOAL_LABELS,
  GOALS,
  INDIAN_CUISINES,
  INTERNATIONAL_CUISINES,
  KITCHEN_EQUIPMENT,
  ONBOARDING_STEPS,
  SPICE_LABELS,
  SPICE_LEVELS,
  USER_DIET_LABELS,
  USER_DIETS,
  toggleDiet,
  toggleFoodFocus,
  profileFromRow,
  validateStep,
  type Cuisine,
  type Profile,
  type ProfileRow,
} from "@tasty365/core";
import { TagInput } from "@/components/tag-input";
import { Button, Choice, Notice } from "@/components/ui";
import { track } from "@/lib/analytics";
import { getSupabase } from "@/lib/supabase";

const toggle = <T,>(xs: T[], x: T) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);

/** International cuisines shown before "Explore more cuisines". */
const FEATURED_INTERNATIONAL = 6;
const DISLIKE_SUGGESTIONS = ["Brinjal", "Bitter gourd", "Mushrooms", "Coriander", "Capsicum", "Coconut"];

/** Unfinished onboarding is kept in this browser so a refresh doesn't lose it. */
const draftKey = (userId: string) => `t365.onboarding.${userId}`;
function readDraft(userId: string): { draft: Profile; index: number } | null {
  try {
    const raw = window.localStorage.getItem(draftKey(userId));
    if (!raw) return null;
    const saved = JSON.parse(raw) as { draft: Profile; index: number };
    // Merge over defaults so drafts saved by an older version still load.
    return { draft: { ...DEFAULT_PROFILE, ...saved.draft }, index: Math.min(Math.max(0, saved.index | 0), ONBOARDING_STEPS.length - 1) };
  } catch {
    return null;
  }
}
const clearDraft = (userId: string) => {
  try {
    window.localStorage.removeItem(draftKey(userId));
  } catch {}
};

export function OnboardingFlow({ existing, mode, startStep }: { existing: ProfileRow | null; mode: "onboarding" | "edit"; startStep?: string | null }) {
  const router = useRouter();
  const userId = existing?.id ?? "anonymous";
  const [initial] = useState(() => (mode === "onboarding" ? readDraft(userId) : null));
  const [draft, setDraft] = useState<Profile>(() => initial?.draft ?? (existing ? profileFromRow(existing) : DEFAULT_PROFILE));
  // Editing from Profile can open a specific step (/onboarding?step=allergies).
  const [index, setIndex] = useState(() => {
    if (initial) return initial.index;
    if (mode !== "edit") return 0;
    return Math.max(0, ONBOARDING_STEPS.findIndex((s) => s.key === startStep));
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cuisineQuery, setCuisineQuery] = useState("");
  const [moreCuisines, setMoreCuisines] = useState(false);
  const progressSave = useRef<Promise<unknown>>(Promise.resolve());

  // Keep the unfinished draft (first-time onboarding only) so refreshing resumes here.
  useEffect(() => {
    if (mode !== "onboarding") return;
    try {
      window.localStorage.setItem(draftKey(userId), JSON.stringify({ draft, index }));
    } catch {}
  }, [draft, index, mode, userId]);

  const step = ONBOARDING_STEPS[index]!;
  const isLast = index === ONBOARDING_STEPS.length - 1;
  const set = (patch: Partial<Profile>) => {
    setError(null);
    setDraft((d) => ({ ...d, ...patch }));
  };

  /** Finish onboarding with what's answered so far; everything else keeps its defaults. */
  async function skip() {
    setBusy(true);
    setError(null);
    // Allergies are only kept with consent (DPDP); without it they're dropped, never stored.
    const value = draft.allergyDataConsent ? draft : { ...draft, allergies: [], customAllergies: [] };
    await progressSave.current;
    const r = await saveMyProfile(getSupabase()!, value, { completeOnboarding: true });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    track({ name: "onboarding_completed" });
    clearDraft(userId);
    await reloadAccount(); // every screen sees the finished profile
    router.replace("/");
  }

  async function next() {
    const problem = validateStep(step.key, draft);
    if (problem) return setError(problem);
    setError(null);
    const supabase = getSupabase()!;
    if (!isLast) {
      // Save progress as we go (first-time onboarding), so leaving and coming back on any
      // device keeps the answers. Not blocking: the final save below is authoritative.
      if (mode === "onboarding") progressSave.current = progressSave.current.then(() => saveMyProfile(supabase, draft, { completeOnboarding: false }));
      setIndex(index + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    setBusy(true);
    await progressSave.current; // never let an earlier progress save land after the final one
    const r = await saveMyProfile(supabase, draft, { completeOnboarding: true });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    if (mode === "onboarding") {
      track({ name: "onboarding_completed" });
      clearDraft(userId);
    }
    await reloadAccount(); // every screen sees the saved answers
    router.replace(mode === "edit" ? "/profile" : "/");
  }

  const hasAllergies = draft.allergies.length > 0 || draft.customAllergies.length > 0;
  const q = cuisineQuery.trim().toLowerCase();
  const matches = (c: Cuisine) => !q || CUISINE_LABELS[c].toLowerCase().includes(q);
  const indian = INDIAN_CUISINES.filter(matches);
  const international = INTERNATIONAL_CUISINES.filter(
    (c, i) => matches(c) && (q || moreCuisines || i < FEATURED_INTERNATIONAL || draft.cuisines.includes(c)),
  );
  const hiddenInternational = INTERNATIONAL_CUISINES.length - international.length;
  const allCuisines = CUISINES.every((c) => draft.cuisines.includes(c));
  const cuisineChoice = (c: Cuisine) => (
    <Choice
      key={c}
      multi
      selected={draft.cuisines.includes(c)}
      onToggle={() => set({ cuisines: toggle(draft.cuisines, c), avoidCuisines: draft.avoidCuisines.filter((x) => x !== c) })}
      label={CUISINE_LABELS[c]}
    />
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-medium text-text-muted">
          Step {index + 1} of {ONBOARDING_STEPS.length}
        </p>
        <div
          className="h-2 overflow-hidden rounded-full bg-surface-muted"
          role="progressbar"
          aria-label="Onboarding progress"
          aria-valuemin={1}
          aria-valuemax={ONBOARDING_STEPS.length}
          aria-valuenow={index + 1}
        >
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((index + 1) / ONBOARDING_STEPS.length) * 100}%` }} />
        </div>
      </div>

      {mode === "onboarding" && index === 0 && (
        <p className="rounded-2xl bg-secondary-soft px-4 py-3 text-primary">
          <strong>Welcome to {brand.name}! 🎉</strong> Let&rsquo;s set up your kitchen — it takes about a minute, and you can change
          anything later.
        </p>
      )}

      <h1 className="text-4xl text-text md:text-5xl">{step.title}</h1>

      {step.key === "diet" && (
        <>
          <label className="block max-w-sm space-y-2">
            <span className="text-sm font-medium">What should we call you? (optional)</span>
            <input
              value={draft.displayName ?? ""}
              onChange={(e) => set({ displayName: e.target.value || null })}
              maxLength={60}
              autoComplete="given-name"
              placeholder="First name"
              className="w-full rounded-xl border border-border bg-surface px-4 py-3 outline-none focus:border-text"
            />
          </label>
          <p className="text-text-muted">Choose all that apply — for example Non-vegetarian and Vegetarian to see both.</p>
          <div role="group" aria-label="How do you eat?" className="grid gap-3 sm:grid-cols-2">
            {USER_DIETS.map((d) => (
              <Choice key={d} multi selected={draft.diets.includes(d)} onToggle={() => set({ diets: toggleDiet(draft.diets, d) })} {...USER_DIET_LABELS[d]} />
            ))}
          </div>
        </>
      )}

      {step.key === "allergies" && (
        <div className="space-y-5">
          <p className="text-text-muted">Select ingredients you&rsquo;re allergic to. We&rsquo;ll try to exclude them from your recipes. Skip if none.</p>
          <div role="group" aria-label="Allergies" className="grid gap-3 sm:grid-cols-2">
            {ALLERGENS.map((a) => (
              <Choice key={a} multi selected={draft.allergies.includes(a)} onToggle={() => set({ allergies: toggle(draft.allergies, a) })} label={ALLERGEN_LABELS[a]} />
            ))}
          </div>
          <TagInput
            label="Other allergies"
            help="Type an ingredient and press Enter or Add. We match it against recipe ingredients, but please always double-check."
            values={draft.customAllergies}
            onChange={(customAllergies) => set({ customAllergies })}
            placeholder="e.g. coconut, celery"
            max={20}
          />
          {hasAllergies && (
            <label className="flex items-start gap-3 rounded-2xl bg-surface-muted p-4">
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
          <p className="rounded-2xl border border-border px-4 py-3 text-sm text-text-muted" role="note">
            <strong className="text-text">Please note:</strong> {ALLERGY_DISCLAIMER}
          </p>
        </div>
      )}

      {step.key === "cuisines" && (
        <div className="space-y-5">
          <p className="text-text-muted">Pick as many as you like — optional. We&rsquo;ll show these more often, alongside some variety.</p>
          <label className="relative block">
            <span className="sr-only">Search cuisines</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-subtle" size={18} aria-hidden />
            <input
              type="search"
              value={cuisineQuery}
              onChange={(e) => setCuisineQuery(e.target.value)}
              placeholder="Search cuisines"
              className="w-full rounded-xl border border-border bg-surface py-3 pl-11 pr-4 outline-none focus:border-text"
            />
          </label>
          {!q && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Choice
                multi
                selected={allCuisines}
                onToggle={() => set(allCuisines ? { cuisines: [] } : { cuisines: [...CUISINES], avoidCuisines: [] })}
                label="All cuisines"
              />
            </div>
          )}
          {indian.length > 0 && (
            <section className="space-y-3" aria-label="Indian cuisines">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-text-subtle">Indian</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{indian.map(cuisineChoice)}</div>
            </section>
          )}
          {international.length > 0 && (
            <section className="space-y-3" aria-label="International cuisines">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-text-subtle">International</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{international.map(cuisineChoice)}</div>
            </section>
          )}
          {!q && hiddenInternational > 0 && (
            <Button type="button" variant="ghost" onClick={() => setMoreCuisines(true)} aria-expanded={false}>
              Explore more cuisines ({hiddenInternational})
            </Button>
          )}
          {(!q || "other cuisines".includes(q)) && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{cuisineChoice("other")}</div>}
          <details className="rounded-2xl bg-surface-muted p-4" open={draft.avoidCuisines.length > 0}>
            <summary className="cursor-pointer text-sm font-semibold text-primary">
              Any cuisines you&rsquo;d rather skip? (optional){draft.avoidCuisines.length ? ` · ${draft.avoidCuisines.length} selected` : ""}
            </summary>
            <p className="mt-2 text-sm text-text-muted">We&rsquo;ll show these less often in your picks. You can still find them in Discover.</p>
            <div role="group" aria-label="Cuisines to skip" className="mt-3 flex flex-wrap gap-2">
              {CUISINES.filter((c) => c !== "other" && !draft.cuisines.includes(c)).map((c) => {
                const on = draft.avoidCuisines.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => set({ avoidCuisines: toggle(draft.avoidCuisines, c) })}
                    className={`rounded-full px-3 py-1.5 text-sm ring-1 ${on ? "bg-danger-soft font-semibold text-danger ring-danger/40" : "bg-surface ring-border hover:ring-text-subtle"}`}
                  >
                    {on ? "✕ " : ""}
                    {CUISINE_LABELS[c]}
                  </button>
                );
              })}
            </div>
          </details>
          {q && indian.length === 0 && international.length === 0 && (
            <p className="text-sm text-text-muted">No cuisine matches &ldquo;{cuisineQuery}&rdquo;. Try &ldquo;Other cuisines&rdquo;.</p>
          )}
        </div>
      )}

      {step.key === "goals" && (
        <div className="space-y-8">
          <fieldset className="space-y-3">
            <legend className="font-semibold">What are you mainly looking for?</legend>
            <p className="text-sm text-text-muted">We&rsquo;ll put matching recipes first in your daily picks and meal plans. You can change this any time.</p>
            <p className="text-sm text-text-muted">Choose one or more (lose weight and gain weight can&rsquo;t be combined).</p>
            <div role="group" aria-label="Main focus" className="grid gap-3 sm:grid-cols-2">
              {FOOD_FOCUSES.map((f) => (
                <Choice key={f} multi selected={draft.foodFocuses.includes(f)} onToggle={() => set({ foodFocuses: toggleFoodFocus(draft.foodFocuses, f) })} label={FOOD_FOCUS_LABELS[f]} hint={FOOD_FOCUS_HINTS[f]} />
              ))}
            </div>
            {(draft.foodFocuses.includes("lose_weight") || draft.foodFocuses.includes("gain_weight")) && <p className="text-xs text-text-muted">{FOOD_FOCUS_NOTE}</p>}
          </fieldset>
          <div className="space-y-3">
            <p className="font-semibold">Anything else that matters to you?</p>
            <p className="text-sm text-text-muted">Optional. Choose as many as you like.</p>
            <div role="group" aria-label="Goals" className="grid gap-3 sm:grid-cols-2">
              {GOALS.map((g) => (
                <Choice key={g} multi selected={draft.goals.includes(g)} onToggle={() => set({ goals: toggle(draft.goals, g) })} label={GOAL_LABELS[g]} hint={GOAL_HINTS[g]} />
              ))}
            </div>
          </div>
        </div>
      )}

      {step.key === "household" && (
        <div className="space-y-8">
          <fieldset className="space-y-2">
            <legend className="font-semibold">How many people do you usually cook for?</legend>
            <p className="text-sm text-text-muted">We&rsquo;ll scale ingredient quantities to this. Nutrition is always shown per serving.</p>
            <div className="flex items-center gap-4">
              <Button type="button" variant="secondary" aria-label="Fewer people" disabled={draft.householdSize <= 1} onClick={() => set({ householdSize: Math.max(1, draft.householdSize - 1) })}>
                −
              </Button>
              <span className="w-8 text-center text-2xl font-semibold" aria-live="polite">
                {draft.householdSize}
              </span>
              <Button type="button" variant="secondary" aria-label="More people" disabled={draft.householdSize >= 20} onClick={() => set({ householdSize: Math.min(20, draft.householdSize + 1) })}>
                +
              </Button>
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="font-semibold">How much time do you usually have to cook?</legend>
            <div role="radiogroup" aria-label="Cooking time" className="grid gap-3 sm:grid-cols-2">
              {COOKING_TIME_PREFERENCES.map((t) => (
                <Choice key={t} selected={draft.cookingTime === t} onToggle={() => set({ cookingTime: t })} label={COOKING_TIME_LABELS[t]} />
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="font-semibold">What&rsquo;s your cooking budget?</legend>
            <p className="text-sm text-text-muted">We&rsquo;ll prioritise recipes using ingredients that fit your budget.</p>
            <div role="radiogroup" aria-label="Budget" className="grid gap-3 sm:grid-cols-3">
              {BUDGET_BANDS.map((b) => (
                <Choice key={b} selected={draft.budget === b} onToggle={() => set({ budget: b })} {...BUDGET_LABELS[b]} />
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="font-semibold">Any ingredients you don&rsquo;t enjoy?</legend>
            <TagInput
              label="Ingredients to avoid"
              help="Add ingredients you'd prefer to avoid. These are preferences, not allergies."
              values={draft.dislikedIngredients}
              onChange={(dislikedIngredients) => set({ dislikedIngredients })}
              placeholder="e.g. brinjal"
              suggestions={DISLIKE_SUGGESTIONS}
            />
          </fieldset>

          <div className="space-y-8 border-t border-border pt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-subtle">Optional — helps us suggest recipes that suit your kitchen</p>

            <fieldset className="space-y-3">
              <legend className="font-semibold">How comfortable are you with cooking?</legend>
              <div role="radiogroup" aria-label="Cooking skill" className="grid gap-3 sm:grid-cols-3">
                {COOKING_SKILLS.map((s) => (
                  <Choice key={s} selected={draft.cookingSkill === s} onToggle={() => set({ cookingSkill: draft.cookingSkill === s ? null : s })} {...COOKING_SKILL_LABELS[s]} />
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="font-semibold">What equipment do you have in your kitchen?</legend>
              <p className="text-sm text-text-muted">Select the equipment you commonly use.</p>
              <div role="group" aria-label="Kitchen equipment" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {KITCHEN_EQUIPMENT.map((e) => (
                  <Choice key={e} multi selected={draft.kitchenEquipment.includes(e)} onToggle={() => set({ kitchenEquipment: toggle(draft.kitchenEquipment, e) })} label={EQUIPMENT_LABELS[e]} />
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="font-semibold">How spicy do you like your food?</legend>
              <div role="radiogroup" aria-label="Spice level" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SPICE_LEVELS.map((s) => (
                  <Choice key={s} selected={draft.spiceLevel === s} onToggle={() => set({ spiceLevel: draft.spiceLevel === s ? null : s })} label={SPICE_LABELS[s]} />
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      )}

      {error && <Notice tone="error">{error}</Notice>}

      <div className="sticky bottom-[calc(3.625rem+env(safe-area-inset-bottom))] z-10 -mx-4 flex items-center justify-between gap-3 border-t border-border bg-background px-4 py-3 md:static md:mx-0 md:bg-transparent md:px-0 md:pt-6">
        <Button
          type="button"
          variant="ghost"
          disabled={index === 0 || busy}
          onClick={() => {
            setError(null);
            setIndex(index - 1);
            window.scrollTo({ top: 0 });
          }}
        >
          Back
        </Button>
        <div className="flex items-center gap-2">
          {mode === "onboarding" && !isLast && (
            <Button type="button" variant="ghost" onClick={skip} disabled={busy}>
              Skip for now
            </Button>
          )}
          <Button type="button" onClick={next} disabled={busy}>
            {busy ? "Saving…" : isLast ? (mode === "edit" ? "Save preferences" : "Finish") : "Continue"}
          </Button>
        </div>
      </div>
      <p className="text-xs text-text-subtle">{brand.name} offers general cooking guidance, not medical or dietary advice.</p>
    </div>
  );
}
