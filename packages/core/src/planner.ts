import { z } from 'zod';
import { dailyPicks } from './discover';
import type { UserConstraints } from './diet';
import { MEAL_TYPE_LABELS } from './labels';
import { formatAmount, toGrams, type Aisle, type IngredientInfo, type Unit } from './nutrition';
import type { Recipe } from './recipe';
import { MEAL_TYPES, type MealType } from './vocabulary';
import { MENU_LANGUAGES, type MenuLanguageCode } from './menu-languages';

/** Planner and grocery list (blueprint §4 weekly planning, §5 grocery lists). */

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export const planEntrySchema = z.object({
  date: z.string().regex(DATE),
  mealType: z.enum(MEAL_TYPES),
  recipeSlug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  servings: z.number().int().min(1).max(20),
});
export type PlanEntryInput = z.infer<typeof planEntrySchema>;
export interface PlanEntry extends PlanEntryInput {
  id: number;
}

// ---------------------------------------------------------------------------
// Dates. Keys are calendar dates ("YYYY-MM-DD"); arithmetic is done in UTC so
// it never shifts across time zones.
// ---------------------------------------------------------------------------

const toUtc = (key: string) => new Date(`${key}T00:00:00Z`);
const toKey = (d: Date) => d.toISOString().slice(0, 10);

export function addDays(key: string, days: number): string {
  const d = toUtc(key);
  d.setUTCDate(d.getUTCDate() + days);
  return toKey(d);
}

/** Monday of the week containing `key` (weeks run Monday–Sunday, as in India). */
export function weekStart(key: string): string {
  const dow = toUtc(key).getUTCDay(); // 0 = Sunday
  return addDays(key, -((dow + 6) % 7));
}

export const weekDates = (start: string) => Array.from({ length: 7 }, (_, i) => addDays(start, i));

/** "Mon 1 Dec" */
export function formatDay(key: string, opts: { weekday?: 'short' | 'long' } = {}): string {
  return new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', weekday: opts.weekday ?? 'short', day: 'numeric', month: 'short' })
    .format(toUtc(key))
    .replace(',', '');
}

/** "1–7 Dec" or "29 Dec – 4 Jan" */
export function formatWeek(start: string): string {
  const end = addDays(start, 6);
  const f = (k: string, month: boolean) =>
    new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', day: 'numeric', ...(month ? { month: 'short' } : {}) }).format(toUtc(k));
  return start.slice(5, 7) === end.slice(5, 7) ? `${f(start, false)}–${f(end, true)}` : `${f(start, true)} – ${f(end, true)}`;
}

// ---------------------------------------------------------------------------
// Grocery list
// ---------------------------------------------------------------------------

export const AISLE_LABELS: Record<Exclude<Aisle, 'none'>, string> = {
  vegetables: 'Vegetables & fruit',
  grains_pulses: 'Grains, dals & flours',
  dairy_eggs: 'Dairy & eggs',
  meat_fish: 'Meat & fish',
  oils_nuts: 'Oils, nuts & coconut',
  spices_pantry: 'Spices & pantry (check before buying)',
};
export const AISLE_ORDER = Object.keys(AISLE_LABELS) as Exclude<Aisle, 'none'>[];

export interface GroceryItem {
  /** Ingredient id — stable key for ticking items off. */
  key: string;
  name: string;
  hindi?: string;
  aisle: Exclude<Aisle, 'none'>;
  amount: string;
  /** Recipes (titles) that need this ingredient. */
  forRecipes: string[];
  /** True when only optional garnishes use it. */
  optional: boolean;
}

/**
 * Combines the ingredients of every planned recipe, scaled to the planned servings.
 * Amounts in a single shared unit stay in that unit (whole pieces rounded up);
 * mixed units are converted to grams.
 */
export function buildGroceryList(
  entries: readonly PlanEntryInput[],
  getRecipe: (slug: string) => Recipe | undefined,
  catalogue: ReadonlyMap<string, IngredientInfo>,
): GroceryItem[] {
  const acc = new Map<string, { info: IngredientInfo; lines: { q: number; unit: Unit }[]; recipes: Set<string>; optional: boolean }>();
  for (const e of entries) {
    const recipe = getRecipe(e.recipeSlug);
    if (!recipe) continue;
    for (const line of recipe.ingredients) {
      const info = catalogue.get(line.ingredient);
      if (!info || info.aisle === 'none') continue;
      const a = acc.get(info.id) ?? { info, lines: [], recipes: new Set<string>(), optional: true };
      a.lines.push({ q: (line.quantity * e.servings) / recipe.servings, unit: line.unit });
      a.recipes.add(recipe.title);
      a.optional &&= !!line.optional;
      acc.set(info.id, a);
    }
  }
  const items: GroceryItem[] = [];
  for (const { info, lines, recipes, optional } of acc.values()) {
    const units = new Set(lines.map((l) => l.unit));
    let amount: string;
    const unit = lines[0]!.unit;
    const total = lines.reduce((s, l) => s + l.q, 0);
    const spoons = unit === 'tsp' || unit === 'tbsp';
    const tbspTotal = unit === 'tsp' ? total / 3 : total;
    // Spoons: under 4 tsp stay in tsp, up to 6 tbsp show tbsp, more becomes cups or grams.
    if (units.size === 1 && spoons && tbspTotal < 6 && !(unit === 'tsp' && total < 4)) {
      amount = formatAmount({ quantity: tbspTotal, unit: 'tbsp' }, 1, 1);
    } else if (units.size === 1 && !(spoons && tbspTotal >= 6)) {
      const q = unit === 'piece' ? Math.ceil(total - 0.05) : total;
      amount = formatAmount({ quantity: q, unit, pieceName: info.pieceName }, 1, 1);
    } else {
      const grams = lines.reduce((s, l) => s + toGrams({ ingredient: info.id, quantity: l.q, unit: l.unit }, info), 0);
      const cup = info.gramsPer.cup;
      amount =
        spoons && units.size === 1 && cup && grams / cup >= 0.5
          ? `about ${formatAmount({ quantity: grams / cup, unit: 'cup' }, 1, 1)}`
          : `about ${formatAmount({ quantity: grams, unit: 'g' }, 1, 1)}`;
    }
    items.push({ key: info.id, name: info.name, hindi: info.hindi, aisle: info.aisle as GroceryItem['aisle'], amount, forRecipes: [...recipes], optional });
  }
  return items.sort((a, b) => AISLE_ORDER.indexOf(a.aisle) - AISLE_ORDER.indexOf(b.aisle) || a.name.localeCompare(b.name));
}

// ---------------------------------------------------------------------------
// Sharing (WhatsApp)
// ---------------------------------------------------------------------------

const MEAL_ORDER = MEAL_TYPES;

/**
 * Week menu for the household cook. In English, Hindi names are added for cooks who read Hindi;
 * in another language the menu's words are translated (see menu-languages.ts).
 */
export function menuShareText(
  entries: readonly PlanEntryInput[],
  getRecipe: (slug: string) => Recipe | undefined,
  start: string,
  brandName: string,
  lang: MenuLanguageCode = 'en',
): string {
  const L = MENU_LANGUAGES[lang];
  const lines = [lang === 'en' ? `🍽️ *${brandName} menu: ${formatWeek(start)}*` : `🍽️ *${L.heading}: ${formatWeek(start)}*`];
  for (const date of weekDates(start)) {
    const day = entries
      .filter((e) => e.date === date)
      .sort((a, b) => MEAL_ORDER.indexOf(a.mealType) - MEAL_ORDER.indexOf(b.mealType));
    if (!day.length) continue;
    const dayName =
      lang === 'en'
        ? formatDay(date, { weekday: 'long' })
        : new Intl.DateTimeFormat(L.locale, { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(`${date}T00:00:00Z`));
    lines.push('', `*${dayName}*`);
    for (const e of day) {
      const r = getRecipe(e.recipeSlug);
      if (!r) continue;
      const name =
        lang === 'en' ? (r.hindiTitle ? `${r.title} (${r.hindiTitle})` : r.title) : L.devanagari && r.hindiTitle ? `${r.hindiTitle} (${r.title})` : r.title;
      lines.push(`${lang === 'en' ? MEAL_TYPE_LABELS[e.mealType] : L.meals[e.mealType]}: ${name} — ${L.forPeople(e.servings)}`);
    }
  }
  if (lines.length === 1) lines.push('', lang === 'en' ? 'Nothing planned yet.' : '—');
  return lines.join('\n');
}

export interface CustomGroceryItem {
  key: string;
  label: string;
}

/** Items still to buy, grouped by aisle. */
export function groceryShareText(
  items: readonly GroceryItem[],
  custom: readonly CustomGroceryItem[],
  checked: ReadonlySet<string>,
  start: string,
  /** The user's own amounts, which replace the calculated ones. */
  amounts: ReadonlyMap<string, string> = new Map(),
): string {
  const lines = [`🛒 *Grocery list: ${formatWeek(start)}*`];
  for (const aisle of AISLE_ORDER) {
    const todo = items.filter((i) => i.aisle === aisle && !checked.has(i.key));
    if (!todo.length) continue;
    lines.push('', `*${AISLE_LABELS[aisle]}*`);
    for (const i of todo) lines.push(`• ${i.name}${i.hindi ? ` (${i.hindi})` : ''} — ${amounts.get(i.key) ?? i.amount}${i.optional ? ' (optional)' : ''}`);
  }
  const extra = custom.filter((c) => !checked.has(c.key));
  if (extra.length) lines.push('', '*Also*', ...extra.map((c) => `• ${c.label}${amounts.has(c.key) ? ` — ${amounts.get(c.key)}` : ''}`));
  if (lines.length === 1) lines.push('', 'Everything is ticked off. 🎉');
  return lines.join('\n');
}

export const whatsappShareUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

// ---------------------------------------------------------------------------
// Quick start: fill empty slots with the daily picks
// ---------------------------------------------------------------------------

/**
 * Suggestions for empty breakfast/lunch/dinner slots from `fromDate` to the end of
 * the week, using the daily picks (always filtered by the user's safety constraints).
 */
export function fillWithPicks(
  existing: readonly PlanEntryInput[],
  recipes: readonly Recipe[],
  start: string,
  fromDate: string,
  user: UserConstraints | null,
  servings: number,
): PlanEntryInput[] {
  const taken = new Set(existing.map((e) => `${e.date}|${e.mealType}`));
  const out: PlanEntryInput[] = [];
  for (const date of weekDates(start)) {
    if (date < fromDate) continue;
    const today = dailyPicks(recipes, date, user);
    const tomorrow = dailyPicks(recipes, addDays(date, 1), user);
    const dayAfter = dailyPicks(recipes, addDays(date, 2), user);
    // Never the same dish twice in one day (planned or suggested).
    const used = new Set(existing.filter((e) => e.date === date).map((e) => e.recipeSlug));
    const pick = (...options: (Recipe | undefined)[]) => options.find((r) => r && !used.has(r.slug));
    const slots: [MealType, () => Recipe | undefined][] = [
      ['breakfast', () => pick(today.breakfast, tomorrow.breakfast)],
      ['lunch', () => pick(today.veg, tomorrow.veg)],
      // Vegetarian households get a second veg dish at dinner.
      ['dinner', () => pick(today.nonVeg, tomorrow.nonVeg, tomorrow.veg, dayAfter.veg)],
    ];
    for (const [mealType, choose] of slots) {
      if (taken.has(`${date}|${mealType}`)) continue;
      const r = choose();
      if (!r) continue;
      used.add(r.slug);
      out.push({ date, mealType, recipeSlug: r.slug, servings });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Nutrition totals for the plan (per person: one serving of each planned meal)
// ---------------------------------------------------------------------------

export const PLAN_NUTRIENTS = ['kcal', 'protein', 'carbs', 'fat', 'fibre'] as const;
export type PlanNutrient = (typeof PLAN_NUTRIENTS)[number];
export type PlanTotals = Record<PlanNutrient, number>;

export interface DayNutrition {
  date: string;
  meals: number;
  /** One serving of each planned meal, i.e. what one person eats from the plan. */
  perPerson: PlanTotals;
  /** True if a recipe's nutrition is partial or a planned recipe no longer exists. */
  partial: boolean;
}

export interface WeekNutrition {
  days: DayNutrition[];
  /** Days with at least one planned meal. */
  plannedDays: number;
  /** Per person, across the planned days. */
  total: PlanTotals;
  /** Per person per planned day. */
  dailyAverage: PlanTotals;
  partial: boolean;
}

const zeroTotals = (): PlanTotals => ({ kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 });
const roundTotals = (t: PlanTotals): PlanTotals =>
  Object.fromEntries(PLAN_NUTRIENTS.map((k) => [k, k === 'kcal' ? Math.round(t[k]) : Math.round(t[k] * 10) / 10])) as PlanTotals;

/**
 * Nutrition from the planned meals only (snacks, drinks and anything off-plan are not counted),
 * derived from each recipe's calculated per-serving nutrition.
 */
export function planNutrition(entries: readonly PlanEntryInput[], start: string, getRecipe: (slug: string) => Recipe | undefined): WeekNutrition {
  const total = zeroTotals();
  let partialWeek = false;
  const days = weekDates(start).map((date) => {
    const t = zeroTotals();
    let partial = false;
    const meals = entries.filter((e) => e.date === date);
    for (const e of meals) {
      const r = getRecipe(e.recipeSlug);
      if (!r) {
        partial = true;
        continue;
      }
      if (PLAN_NUTRIENTS.some((k) => r.nutrition.incomplete.includes(k))) partial = true;
      for (const k of PLAN_NUTRIENTS) t[k] += r.nutrition.perServing[k];
    }
    for (const k of PLAN_NUTRIENTS) total[k] += t[k];
    partialWeek ||= partial;
    return { date, meals: meals.length, perPerson: roundTotals(t), partial };
  });
  const plannedDays = days.filter((d) => d.meals > 0).length;
  const avg = zeroTotals();
  for (const k of PLAN_NUTRIENTS) avg[k] = plannedDays ? total[k] / plannedDays : 0;
  return { days, plannedDays, total: roundTotals(total), dailyAverage: roundTotals(avg), partial: partialWeek };
}
