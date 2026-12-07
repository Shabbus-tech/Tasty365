import { checkSuitability, type UserConstraints } from './diet';
import { CUISINE_LABELS, DISH_TYPE_LABELS, MEAL_TYPE_LABELS } from './labels';
import type { Recipe } from './recipe';
import type { Cuisine, Difficulty, DishType, HealthTag, MealType, NonVegProtein, RecipeDiet } from './vocabulary';

export const isVegDiet = (d: RecipeDiet) => d === 'vegan' || d === 'vegetarian';

/**
 * Practical collections, defined only from recipe data (time, difficulty, tags, cost band).
 * Shared by Discover, Explore and the apps.
 */
/** Thresholds for the calorie-based collections (per serving). */
export const LIGHTER_MEAL = { maxKcal: 400, minProtein: 12, minFibre: 4 } as const;
export const HEARTY_MEAL = { minKcal: 450, minProtein: 15 } as const;

/** Filling but lighter: modest calories with real protein and fibre. Side dishes don't count as a meal. */
export function isLighterMeal(r: Recipe): boolean {
  const n = r.nutrition.perServing;
  return r.dishType !== 'side' && n.kcal <= LIGHTER_MEAL.maxKcal && n.protein >= LIGHTER_MEAL.minProtein && n.fibre >= LIGHTER_MEAL.minFibre;
}

/** More energy per serving, with protein, for people who want to eat more. */
export function isHeartyMeal(r: Recipe): boolean {
  const n = r.nutrition.perServing;
  return n.kcal >= HEARTY_MEAL.minKcal && n.protein >= HEARTY_MEAL.minProtein;
}

/** Sugar per serving for "Lower sugar" (from derived nutrition; recipes with incomplete sugar data never qualify). */
export const LOWER_SUGAR = { maxSugar: 5 } as const;
/** Ingredients added to sweeten a dish. "No added sugar" means none of these — not sugar-free (milk, fruit and vegetables have natural sugar). */
export const SWEETENER_INGREDIENTS: readonly string[] = ['sugar', 'jaggery', 'honey', 'dates'];

export function isLowerSugar(r: Recipe): boolean {
  return !(r.nutrition.incomplete ?? []).includes('sugar') && r.nutrition.perServing.sugar <= LOWER_SUGAR.maxSugar;
}
export const hasNoAddedSugar = (r: Recipe) => !r.ingredients.some((l) => SWEETENER_INGREDIENTS.includes(l.ingredient));

export const SMART_COLLECTIONS = {
  quick_easy: { label: 'Quick & easy', hint: 'Easy recipes ready in 30 minutes or less', match: (r: Recipe) => r.difficulty === 'easy' && r.totalMinutes <= 30 },
  one_pot: { label: 'One-pot', hint: 'Cooked in a single pot or pan', match: (r: Recipe) => r.lifestyle.includes('one_pot') },
  budget: { label: 'Budget-friendly', hint: 'Everyday, affordable ingredients', match: (r: Recipe) => r.costBand === 'low' },
  beginner: { label: 'Beginner-friendly', hint: 'Easy, few steps, short ingredient list', match: (r: Recipe) => r.difficulty === 'easy' && r.steps.length <= 4 && r.ingredients.filter((l) => !l.optional).length <= 10 },
  meal_prep: { label: 'Meal prep', hint: 'Keeps well — cook once, eat twice', match: (r: Recipe) => r.lifestyle.includes('meal_prep') },
  tiffin: { label: 'Tiffin-friendly', hint: 'Packs well for lunch boxes', match: (r: Recipe) => r.lifestyle.includes('tiffin') },
  // Calorie-based collections use published per-serving thresholds on derived nutrition only.
  // They describe the food, never an outcome: no "weight loss" or "weight gain" claims (AI_RULES §9).
  lighter: {
    label: 'Lighter meals',
    hint: `Up to ${LIGHTER_MEAL.maxKcal} kcal a serving, with at least ${LIGHTER_MEAL.minProtein} g protein and ${LIGHTER_MEAL.minFibre} g fibre`,
    match: (r: Recipe) => isLighterMeal(r),
  },
  lower_sugar: {
    label: 'Lower sugar',
    hint: `Up to ${LOWER_SUGAR.maxSugar} g sugar a serving, natural sugars included`,
    match: (r: Recipe) => isLowerSugar(r),
  },
  no_added_sugar: {
    label: 'No added sugar',
    hint: 'No sugar, jaggery, honey or dates added (natural sugars from milk, fruit and vegetables remain)',
    match: (r: Recipe) => hasNoAddedSugar(r),
  },
  hearty: {
    label: 'Hearty meals',
    hint: `At least ${HEARTY_MEAL.minKcal} kcal a serving, with at least ${HEARTY_MEAL.minProtein} g protein`,
    match: (r: Recipe) => isHeartyMeal(r),
  },
} as const satisfies Record<string, { label: string; hint: string; match: (r: Recipe) => boolean }>;
export type SmartCollection = keyof typeof SMART_COLLECTIONS;
export const SMART_COLLECTION_KEYS = Object.keys(SMART_COLLECTIONS) as SmartCollection[];

export interface RecipeFilters {
  query?: string;
  /** veg = vegetarian incl. vegan; vegan = no animal products at all. */
  veg?: 'veg' | 'vegan' | 'non_veg';
  mealType?: MealType;
  cuisine?: Cuisine;
  maxMinutes?: number;
  healthTag?: HealthTag;
  dishType?: DishType;
  /** Smart collection (see SMART_COLLECTIONS). */
  collection?: SmartCollection;
  difficulty?: Difficulty;
  /** Non-veg sub-filter: egg, chicken, mutton, fish or prawn. */
  protein?: NonVegProtein;
}

const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ');

function haystack(r: Recipe): string {
  return normalise(
    [
      r.title,
      r.hindiTitle ?? '',
      r.description,
      CUISINE_LABELS[r.cuisine],
      r.dishType ? DISH_TYPE_LABELS[r.dishType] : '',
      r.dishType === 'salad' ? 'salad' : '',
      ...r.mealTypes.map((m) => MEAL_TYPE_LABELS[m]),
      ...r.ingredients.flatMap((i) => [i.name, i.hindi ?? '']),
    ].join(' '),
  );
}

/** Every word of the query must appear somewhere in the recipe (title, ingredients, cuisine…). */
export function matchesQuery(r: Recipe, query: string): boolean {
  const words = normalise(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const h = haystack(r);
  return words.every((w) => h.includes(w));
}

export function matchesFilters(r: Recipe, f: RecipeFilters): boolean {
  if (f.veg === 'veg' && !isVegDiet(r.diet)) return false;
  if (f.veg === 'non_veg' && isVegDiet(r.diet)) return false;
  if (f.veg === 'vegan' && r.diet !== 'vegan') return false;
  if (f.mealType && !r.mealTypes.includes(f.mealType)) return false;
  if (f.cuisine && r.cuisine !== f.cuisine) return false;
  if (f.maxMinutes !== undefined && r.totalMinutes > f.maxMinutes) return false;
  if (f.healthTag && !r.healthTags.includes(f.healthTag)) return false;
  if (f.dishType && r.dishType !== f.dishType) return false;
  if (f.protein && !r.proteins.includes(f.protein)) return false;
  if (f.collection && !SMART_COLLECTIONS[f.collection].match(r)) return false;
  if (f.difficulty && r.difficulty !== f.difficulty) return false;
  return f.query ? matchesQuery(r, f.query) : true;
}

export interface DiscoverResult {
  recipes: Recipe[];
  /** Matching recipes hidden because of the user's diet, allergies or dislikes. */
  hiddenForUser: number;
}

/**
 * Filters recipes for display. The user's safety constraints are always applied
 * first (checkSuitability) — no filter combination can surface an unsafe recipe.
 */
export function discoverRecipes(all: readonly Recipe[], f: RecipeFilters, user: UserConstraints | null): DiscoverResult {
  const matching = all.filter((r) => matchesFilters(r, f));
  const recipes = user ? matching.filter((r) => checkSuitability(r, user).ok) : matching;
  return { recipes, hiddenForUser: matching.length - recipes.length };
}

/**
 * Sort orders for recipe lists. "Most popular" is deliberately absent: there is no
 * aggregate popularity data yet, and we never fake it (see docs/AUDIT.md).
 */
export const RECIPE_SORTS = {
  az: 'A–Z',
  newest: 'Newest',
  quickest: 'Quickest',
  protein: 'Highest protein',
  calories: 'Lowest calories',
} as const;
export type RecipeSort = keyof typeof RECIPE_SORTS;
export const RECIPE_SORT_KEYS = Object.keys(RECIPE_SORTS) as RecipeSort[];

/**
 * Returns a sorted copy. `addedOrder` maps slug → position in which recipes were published
 * (higher = newer); ties always fall back to the title so the order is stable.
 */
export function sortRecipes(recipes: readonly Recipe[], sort: RecipeSort, addedOrder?: ReadonlyMap<string, number>): Recipe[] {
  const byTitle = (a: Recipe, b: Recipe) => a.title.localeCompare(b.title);
  const n = (r: Recipe) => r.nutrition.perServing;
  const cmp: Record<RecipeSort, (a: Recipe, b: Recipe) => number> = {
    az: () => 0,
    newest: (a, b) => (addedOrder?.get(b.slug) ?? -1) - (addedOrder?.get(a.slug) ?? -1),
    quickest: (a, b) => a.totalMinutes - b.totalMinutes,
    protein: (a, b) => n(b).protein - n(a).protein,
    calories: (a, b) => n(a).kcal - n(b).kcal,
  };
  return [...recipes].sort((a, b) => cmp[sort](a, b) || byTitle(a, b));
}

/** Recipes shown per "Load more" step in long lists. */
export const RECIPE_PAGE_SIZE = 24;

/** "YYYY-MM-DD" for the given instant in a time zone (India by default). */
export function localDateKey(date: Date, timeZone = 'Asia/Kolkata'): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Deterministic rotation: a fixed shuffled order of the pool, advanced one step per
 * day, so every recipe appears once before any repeats and the pick is stable all day.
 */
function rotate<T extends { slug: string }>(pool: readonly T[], dateKey: string, salt: string): T | undefined {
  if (pool.length === 0) return undefined;
  const order = [...pool].sort((a, b) => hash(salt + a.slug) - hash(salt + b.slug) || a.slug.localeCompare(b.slug));
  const day = Math.floor(Date.parse(`${dateKey}T00:00:00Z`) / 86_400_000);
  return order[((day % order.length) + order.length) % order.length];
}

export interface DailyPicks {
  veg?: Recipe;
  /** Absent when the user does not eat non-vegetarian food. */
  nonVeg?: Recipe;
  breakfast?: Recipe;
}

/** Today's featured recipes (blueprint §6). Personal scoring arrives in Phase 5. */
export function dailyPicks(all: readonly Recipe[], dateKey: string, user: UserConstraints | null): DailyPicks {
  const ok = user ? all.filter((r) => checkSuitability(r, user).ok) : [...all];
  const mains = ok.filter((r) => r.mealTypes.includes('lunch') || r.mealTypes.includes('dinner'));
  return {
    veg: rotate(mains.filter((r) => isVegDiet(r.diet)), dateKey, 'veg'),
    nonVeg: rotate(mains.filter((r) => !isVegDiet(r.diet)), dateKey, 'nonveg'),
    breakfast: rotate(ok.filter((r) => r.mealTypes.includes('breakfast')), dateKey, 'breakfast'),
  };
}
