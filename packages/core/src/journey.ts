import { balanceScore } from './balance';
import { addDays } from './planner';
import type { CookedRecord } from './recommend';
import type { Recipe } from './recipe';
import type { Cuisine } from './vocabulary';

/** "My 365 Journey": progress built only from what the user logged as cooked. */

export const JOURNEY_GOAL = 365;

export interface Milestone {
  id: string;
  label: string;
  description: string;
  progress: number;
  target: number;
  done: boolean;
}

export interface JourneySummary {
  /** Meals logged this calendar year, towards 365. */
  year: number;
  yearCount: number;
  total: number;
  distinctRecipes: number;
  currentStreak: number;
  longestStreak: number;
  cuisines: Cuisine[];
  /** Ingredient ids from the "vegetables & fruit" aisle across cooked recipes. */
  plants: string[];
  /** Share of cooked meals that were vegetarian or vegan (null before any). */
  meatFreeShare: number | null;
  /** Average Balance score of cooked meals (null before any). */
  avgBalance: number | null;
  /** Cooking days in the last 12 weeks, oldest first, for a calendar grid. */
  days: { date: string; count: number }[];
  milestones: Milestone[];
}

const MILESTONES: { id: string; label: string; description: string; target: number; value: (s: JourneySummary) => number }[] = [
  { id: 'first', label: 'First dish', description: 'Log your first home-cooked meal', target: 1, value: (s) => s.total },
  { id: 'week', label: 'A week of meals', description: 'Cook 7 meals', target: 7, value: (s) => s.total },
  { id: 'streak7', label: '7-day streak', description: 'Cook on 7 days in a row', target: 7, value: (s) => s.longestStreak },
  { id: 'variety', label: 'Variety cook', description: 'Cook 25 different recipes', target: 25, value: (s) => s.distinctRecipes },
  { id: 'explorer', label: 'Cuisine explorer', description: 'Cook from 5 cuisines', target: 5, value: (s) => s.cuisines.length },
  { id: 'plants', label: 'Eat the rainbow', description: 'Cook with 30 vegetables and fruits', target: 30, value: (s) => s.plants.length },
  { id: 'hundred', label: 'Century', description: 'Cook 100 meals', target: 100, value: (s) => s.total },
  { id: 'year', label: '365 club', description: 'Cook 365 meals in a year', target: JOURNEY_GOAL, value: (s) => s.yearCount },
];

/** Longest run of consecutive dates, and the run ending today (or yesterday, so a streak survives until bedtime). */
export function streaks(dates: Iterable<string>, today: string): { current: number; longest: number } {
  const set = new Set(dates);
  let longest = 0;
  for (const d of set) {
    if (set.has(addDays(d, -1))) continue; // not the start of a run
    let n = 1;
    while (set.has(addDays(d, n))) n++;
    longest = Math.max(longest, n);
  }
  let current = 0;
  let d = set.has(today) ? today : addDays(today, -1);
  while (set.has(d)) {
    current++;
    d = addDays(d, -1);
  }
  return { current, longest };
}

export function journeySummary(
  history: readonly CookedRecord[],
  getRecipe: (slug: string) => Recipe | undefined,
  today: string,
): JourneySummary {
  const year = Number(today.slice(0, 4));
  const past = history.filter((h) => h.cookedOn <= today);
  const known = past.map((h) => getRecipe(h.slug)).filter((r): r is Recipe => !!r);
  const { current, longest } = streaks(past.map((h) => h.cookedOn), today);
  const perDay = new Map<string, number>();
  for (const h of past) perDay.set(h.cookedOn, (perDay.get(h.cookedOn) ?? 0) + 1);
  const start = addDays(today, -83);
  const summary: JourneySummary = {
    year,
    yearCount: past.filter((h) => h.cookedOn.startsWith(`${year}-`)).length,
    total: past.length,
    distinctRecipes: new Set(past.map((h) => h.slug)).size,
    currentStreak: current,
    longestStreak: longest,
    cuisines: [...new Set(known.map((r) => r.cuisine))].filter((c) => c !== 'other').sort(),
    plants: [...new Set(known.flatMap((r) => r.ingredients.filter((l) => l.aisle === 'vegetables').map((l) => l.ingredient)))].sort(),
    meatFreeShare: known.length ? known.filter((r) => r.diet === 'vegan' || r.diet === 'vegetarian').length / known.length : null,
    avgBalance: known.length ? Math.round((known.reduce((s, r) => s + balanceScore(r.nutrition, r.addedSugarG).score, 0) / known.length) * 10) / 10 : null,
    days: Array.from({ length: 84 }, (_, i) => addDays(start, i)).map((date) => ({ date, count: perDay.get(date) ?? 0 })),
    milestones: [],
  };
  summary.milestones = MILESTONES.map(({ value, ...m }) => {
    const progress = Math.min(m.target, value(summary));
    return { ...m, progress, done: progress >= m.target };
  });
  return summary;
}
