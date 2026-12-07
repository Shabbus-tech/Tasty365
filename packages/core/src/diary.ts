import { PLAN_NUTRIENTS, addDays, type PlanTotals } from './planner';
import type { Recipe } from './recipe';
import { MEAL_TYPES, type MealType } from './vocabulary';

/**
 * Food diary: what the user actually ate. Nutrition comes only from our recipes' calculated
 * per-serving values × servings eaten; notes ("2 rotis from the canteen") are kept but never
 * given numbers (AI_RULES §1, never invent nutrition). No targets or goals are shown (§9).
 */
export interface DiaryEntry {
  id: number;
  date: string;
  mealType: MealType;
  recipeSlug: string | null;
  customLabel: string | null;
  servings: number;
}

export const DIARY_SERVINGS = { min: 0.5, max: 10, step: 0.5 } as const;
/** Entries per day; the database enforces the same cap (food_diary migration). */
export const MAX_DIARY_ENTRIES_PER_DAY = 40;
export const DIARY_NOTE_MAX = 80;

/** One step up or down, kept within range. */
export function nextDiaryServings(current: number, dir: 1 | -1): number {
  const next = Math.round((current + dir * DIARY_SERVINGS.step) * 2) / 2;
  return Math.min(DIARY_SERVINGS.max, Math.max(DIARY_SERVINGS.min, next));
}

export const formatServings = (s: number) => `${s} ${s === 1 ? 'serving' : 'servings'}`;

/** Tidies a typed note, or explains why it can't be used. */
export function diaryNote(raw: string): { ok: true; label: string } | { ok: false; error: string } {
  const label = raw.replace(/\s+/g, ' ').trim();
  if (!label) return { ok: false, error: 'Type what you ate, e.g. “2 rotis”.' };
  if (label.length > DIARY_NOTE_MAX) return { ok: false, error: `Keep it to ${DIARY_NOTE_MAX} characters or fewer.` };
  return { ok: true, label };
}

const zero = (): PlanTotals => ({ kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 });
const round = (t: PlanTotals): PlanTotals =>
  Object.fromEntries(PLAN_NUTRIENTS.map((k) => [k, k === 'kcal' ? Math.round(t[k]) : Math.round(t[k] * 10) / 10])) as PlanTotals;

export interface DiaryDay {
  date: string;
  meals: { mealType: MealType; entries: DiaryEntry[] }[];
  /** From logged recipes only. */
  totals: PlanTotals;
  /** Notes and retired recipes, which aren't in the totals. */
  notCounted: number;
  /** Some recipe nutrition is incomplete (an estimate). */
  partial: boolean;
  entries: number;
}

export function diaryDay(entries: readonly DiaryEntry[], date: string, getRecipe: (slug: string) => Recipe | undefined): DiaryDay {
  const today = entries.filter((e) => e.date === date);
  const t = zero();
  let notCounted = 0;
  let partial = false;
  for (const e of today) {
    const r = e.recipeSlug ? getRecipe(e.recipeSlug) : undefined;
    if (!r) {
      notCounted++;
      continue;
    }
    if (PLAN_NUTRIENTS.some((k) => r.nutrition.incomplete.includes(k))) partial = true;
    for (const k of PLAN_NUTRIENTS) t[k] += r.nutrition.perServing[k] * e.servings;
  }
  return {
    date,
    meals: MEAL_TYPES.map((mealType) => ({ mealType, entries: today.filter((e) => e.mealType === mealType) })),
    totals: round(t),
    notCounted,
    partial,
    entries: today.length,
  };
}

/** The 7 days ending on `end`, for a short history (days with nothing logged show as empty). */
export function diaryWeek(entries: readonly DiaryEntry[], end: string, getRecipe: (slug: string) => Recipe | undefined): DiaryDay[] {
  return Array.from({ length: 7 }, (_, i) => diaryDay(entries, addDays(end, i - 6), getRecipe));
}

/**
 * Today's planned meals as diary entries to add: one serving each (the plan counts the whole
 * household; the diary is what you ate). Skips meals already logged for the same slot.
 */
export function planToDiary(
  plan: readonly { date: string; mealType: MealType; recipeSlug: string }[],
  diary: readonly DiaryEntry[],
  date: string,
): { date: string; mealType: MealType; recipeSlug: string; servings: number }[] {
  const logged = new Set(diary.filter((e) => e.date === date).map((e) => `${e.mealType}|${e.recipeSlug}`));
  return plan
    .filter((p) => p.date === date && !logged.has(`${p.mealType}|${p.recipeSlug}`))
    .map((p) => ({ date, mealType: p.mealType, recipeSlug: p.recipeSlug, servings: 1 }));
}
