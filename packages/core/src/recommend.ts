import { LIGHTER_MEAL, isHeartyMeal, isLighterMeal, isVegDiet } from './discover';
import { allowedRecipeDiets, checkSuitability, primaryDiet, type UserConstraints } from './diet';
import { missingEquipment } from './kitchen';
import { CUISINE_LABELS, USER_DIET_LABELS } from './labels';
import { matchingTerms } from './match';
import { HEALTH_TAG_RULES } from './nutrition';
import { addDays, weekDates, type PlanEntryInput } from './planner';
import { toUserConstraints, type Profile, type ProfileWithFamily } from './profile';
import type { Recipe } from './recipe';
import type { FoodFocus, Goal, HealthTag, MealType } from './vocabulary';

/**
 * Personal recommendation engine (blueprint §6). Deterministic and explainable:
 * every point comes from a named rule, and the top reasons are shown to the user.
 * Safety (diet, allergies) is a hard filter applied before any scoring.
 */
export const RECOMMENDER_VERSION = 'rec-v1';

export interface CookedRecord {
  slug: string;
  cookedOn: string; // YYYY-MM-DD
  rating: number | null;
}

export interface RecommendationContext {
  profile: ProfileWithFamily;
  /** Cooking history, most recent first is not required. */
  history: readonly CookedRecord[];
  saved: ReadonlySet<string>;
  /** Meals already planned (any dates). */
  planned: readonly PlanEntryInput[];
}

export interface Scored {
  recipe: Recipe;
  score: number;
  /** Positive reasons, strongest first (for display). */
  reasons: string[];
}

export const PICK_SLOTS = ['veg', 'nonVeg', 'breakfast'] as const;
export type PickSlot = (typeof PICK_SLOTS)[number];

/**
 * Goals map to measurable recipe facts only (health tags with published thresholds,
 * vegetable count, added-sugar ingredients) — never calorie targets or medical rules.
 * Weight management is treated as general balance, not as weight loss.
 */
const GOAL_TAGS: Partial<Record<Goal, { tag: HealthTag; weight: number }[]>> = {
  higher_protein: [{ tag: 'high_protein', weight: 3 }],
  balanced_eating: [{ tag: 'balanced', weight: 2 }],
  general_wellness: [{ tag: 'balanced', weight: 1 }],
  portion_awareness: [{ tag: 'lighter_portion', weight: 2 }],
  more_fibre: [{ tag: 'high_fibre', weight: 2.5 }],
  weight_management: [
    { tag: 'balanced', weight: 1.5 },
    { tag: 'high_fibre', weight: 1 },
  ],
};

/** Classic comfort dishes for the "Tasty food" focus: curries, rice dishes, parathas, rolls and street snacks. */
export function isComfortFavourite(r: Recipe): boolean {
  if (r.dishType === 'curry' || r.dishType === 'rice' || r.dishType === 'snack') return true;
  return /paratha|kathi|pav|biryani|tikka|makhani|chole|rajma|bhurji|thepla/i.test(r.title);
}

/**
 * The main food focus from sign-up is the strongest preference after safety. It lifts
 * recipes by published nutrition rules (see SMART_COLLECTIONS) and never hides any.
 */
function focusScore(f: FoodFocus, r: Recipe, add: (w: number, text?: string) => void) {
  const n = r.nutrition.perServing;
  switch (f) {
    case 'lose_weight':
      if (isLighterMeal(r)) add(4, `Lighter meal: ${n.kcal} kcal, ${Math.round(n.protein)} g protein`);
      else if (n.kcal <= LIGHTER_MEAL.maxKcal) add(1);
      else if (n.kcal > 550) add(-3);
      return;
    case 'gain_weight':
      if (isHeartyMeal(r)) add(4, `Hearty meal: ${n.kcal} kcal, ${Math.round(n.protein)} g protein`);
      else if (n.kcal >= 380 && n.protein >= 12) add(1.5);
      else if (n.kcal < 250) add(-3);
      return;
    case 'healthy':
      if (r.healthTags.includes('balanced')) add(2.5, 'Balanced meal');
      if (r.healthTags.includes('high_fibre')) add(1);
      if (r.healthTags.includes('lower_saturated_fat')) add(0.5);
      if (r.hasAddedSugar) add(-1);
      return;
    case 'tasty':
      if (isComfortFavourite(r)) add(3, 'A comfort-food favourite');
      return;
  }
}

const TIME_LIMIT = { under_15: 15, under_30: 30, under_60: 60, any: Infinity } as const;

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

function hash01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 2 ** 32;
}

/** Scores one recipe for one user on one date. Higher is better. */
export function scoreRecipe(recipe: Recipe, ctx: RecommendationContext, dateKey: string): Scored {
  const p = ctx.profile;
  let score = 0;
  const reasons: { text: string; weight: number }[] = [];
  const add = (weight: number, text?: string) => {
    score += weight;
    if (text && weight > 0) reasons.push({ text, weight });
  };

  // Priority (after the hard safety filter): dislikes > food focus > goals > cuisine > equipment >
  // skill > time > budget. Weights decrease in that order. Spice level only adds tips.
  if (matchingTerms(recipe.ingredients, p.dislikedIngredients).length > 0) add(-10);

  for (const f of p.foodFocuses) focusScore(f, recipe, add);

  // Several diets chosen (e.g. non-vegetarian + vegetarian): favour recipes that fit the stricter
  // choices too, so picks include a real mix instead of only the widest diet.
  const primary = primaryDiet(p.diets);
  const extra = p.diets.find((d) => d !== primary && allowedRecipeDiets(d).includes(recipe.diet));
  if (extra) add(1.5, `Fits your ${USER_DIET_LABELS[extra].label.toLowerCase()} choice`);

  for (const g of p.goals) {
    for (const m of GOAL_TAGS[g] ?? []) if (recipe.healthTags.includes(m.tag)) add(m.weight, `${HEALTH_TAG_RULES[m.tag].label}, for your goal`);
  }
  if (p.goals.includes('more_vegetables') && recipe.vegetableCount >= 3) add(2, 'Plenty of vegetables');
  if (p.goals.includes('less_added_sugar')) add(recipe.hasAddedSugar ? -1 : 1, recipe.hasAddedSugar ? undefined : 'No added sugar');
  if (p.goals.includes('meal_planning') && recipe.lifestyle.includes('meal_prep')) add(1, 'Good for meal prep');

  // Cuisines are a preference, not a filter: they lift a recipe without hiding others.
  if (p.cuisines.length && p.cuisines.includes(recipe.cuisine)) add(2.5, `You like ${CUISINE_LABELS[recipe.cuisine]} food`);
  if (p.avoidCuisines.includes(recipe.cuisine)) add(-4);

  if (missingEquipment(recipe, p.kitchenEquipment).length > 0) add(-3);

  if (p.cookingSkill === 'beginner') add(recipe.difficulty === 'easy' ? 1.5 : recipe.difficulty === 'hard' ? -2 : 0, recipe.difficulty === 'easy' ? 'Easy to cook' : undefined);
  if (p.cookingSkill === 'advanced' && recipe.difficulty !== 'easy') add(0.5);

  const limit = TIME_LIMIT[p.cookingTime];
  if (limit !== Infinity) {
    if (recipe.totalMinutes <= limit) add(2, `Ready in ${recipe.totalMinutes} min`);
    else add(recipe.totalMinutes > limit * 2 ? -3 : -1.5);
    if (recipe.soakHours && limit <= 30) add(-1);
  }

  if (p.budget === 'low') add(recipe.costBand === 'low' ? 1 : recipe.costBand === 'high' ? -2 : -0.5, recipe.costBand === 'low' ? 'Budget-friendly' : undefined);
  if (p.budget === 'medium' && recipe.costBand === 'high') add(-1);


  if (ctx.saved.has(recipe.slug)) add(1.5, 'You saved this');

  const mine = ctx.history.filter((h) => h.slug === recipe.slug);
  const ratings = mine.map((h) => h.rating).filter((r): r is number => r !== null);
  if (ratings.length) {
    const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
    add(avg - 3, avg >= 4 ? `You rated it ${Math.round(avg)}★` : undefined);
  }
  const lastCooked = mine.map((h) => daysBetween(h.cookedOn, dateKey)).filter((d) => d >= 0).sort((a, b) => a - b)[0];
  if (lastCooked !== undefined) add(lastCooked <= 3 ? -6 : lastCooked <= 7 ? -3 : 0);

  // Already planned within 3 days either side: offer something different.
  if (ctx.planned.some((e) => e.recipeSlug === recipe.slug && Math.abs(daysBetween(e.date, dateKey)) <= 3)) add(-2);

  // Tiny date-salted tie-breaker so equal scores rotate day to day.
  score += hash01(`${dateKey}:${recipe.slug}`) * 0.5;

  return { recipe, score, reasons: reasons.sort((a, b) => b.weight - a.weight).map((r) => r.text) };
}

function slotPool(recipes: readonly Recipe[], slot: PickSlot | MealType, user: UserConstraints): Recipe[] {
  const safe = recipes.filter((r) => checkSuitability(r, user).ok);
  switch (slot) {
    case 'veg':
      return safe.filter((r) => isVegDiet(r.diet) && (r.mealTypes.includes('lunch') || r.mealTypes.includes('dinner')));
    case 'nonVeg':
      return safe.filter((r) => !isVegDiet(r.diet) && (r.mealTypes.includes('lunch') || r.mealTypes.includes('dinner')));
    default:
      return safe.filter((r) => r.mealTypes.includes(slot));
  }
}

/** Safe recipes for a slot, best first. */
export function rankRecipes(recipes: readonly Recipe[], slot: PickSlot | MealType, ctx: RecommendationContext, dateKey: string): Scored[] {
  const user = toUserConstraints(ctx.profile);
  return slotPool(recipes, slot, user)
    .map((r) => scoreRecipe(r, ctx, dateKey))
    .sort((a, b) => b.score - a.score || a.recipe.slug.localeCompare(b.recipe.slug));
}

export type PersonalPicks = Partial<Record<PickSlot, Scored>>;

/**
 * Today's personal picks. `skip[slot]` = how many times the user tapped "Show me
 * something else" for that slot today; it moves down the ranking. Yesterday's
 * picks are nudged down so the home screen changes day to day.
 */
export function personalPicks(
  recipes: readonly Recipe[],
  ctx: RecommendationContext,
  dateKey: string,
  skip: Partial<Record<PickSlot, number>> = {},
  avoid: ReadonlySet<string> = yesterdaysPicks(recipes, ctx, dateKey),
): PersonalPicks {
  const out: PersonalPicks = {};
  const used = new Set<string>();
  for (const slot of PICK_SLOTS) {
    const ranked = rankRecipes(recipes, slot, ctx, dateKey)
      .map((s) => (avoid.has(s.recipe.slug) ? { ...s, score: s.score - 2 } : s))
      .sort((a, b) => b.score - a.score || a.recipe.slug.localeCompare(b.recipe.slug))
      .filter((s) => !used.has(s.recipe.slug));
    if (!ranked.length) continue;
    const pick = ranked[(skip[slot] ?? 0) % ranked.length]!;
    out[slot] = pick;
    used.add(pick.recipe.slug);
  }
  return out;
}

function yesterdaysPicks(recipes: readonly Recipe[], ctx: RecommendationContext, dateKey: string): Set<string> {
  const y = personalPicks(recipes, ctx, addDays(dateKey, -1), {}, new Set());
  return new Set(Object.values(y).map((s) => s!.recipe.slug));
}

/**
 * Personalised "fill empty slots" for the planner: best-ranked safe recipe per
 * empty breakfast/lunch/dinner, avoiding repeats within the day and, where the
 * pool allows, within the week.
 */
export function planSuggestions(
  existing: readonly PlanEntryInput[],
  recipes: readonly Recipe[],
  start: string,
  fromDate: string,
  ctx: RecommendationContext,
  servings: number,
  /** Dishes to steer away from (e.g. the ones "Regenerate" is replacing). */
  avoid: ReadonlySet<string> = new Set(),
): PlanEntryInput[] {
  const taken = new Set(existing.map((e) => `${e.date}|${e.mealType}`));
  const bySlug = new Map(recipes.map((r) => [r.slug, r]));
  // Fresh ingredients already bought for the week (vegetables, dairy, meat): reusing them
  // means less waste and a shorter grocery list.
  const fresh = new Map<string, number>();
  const addFresh = (slug: string) => {
    for (const l of bySlug.get(slug)?.ingredients ?? [])
      if (!l.optional && (l.aisle === 'vegetables' || l.aisle === 'dairy_eggs' || l.aisle === 'meat_fish')) fresh.set(l.ingredient, (fresh.get(l.ingredient) ?? 0) + 1);
  };
  for (const e of existing) addFresh(e.recipeSlug);
  const reuse = (r: Recipe) => {
    const ids = new Set(r.ingredients.filter((l) => !l.optional && fresh.has(l.ingredient) && !COMMON_FRESH.has(l.ingredient)).map((l) => l.ingredient));
    return Math.min(1.5, ids.size * 0.5);
  };
  const weekUse = new Map<string, number>();
  for (const e of existing) weekUse.set(e.recipeSlug, (weekUse.get(e.recipeSlug) ?? 0) + 1);
  const out: PlanEntryInput[] = [];
  const planned = [...existing];
  for (const date of weekDates(start)) {
    if (date < fromDate) continue;
    const dayUsed = new Set(planned.filter((e) => e.date === date).map((e) => e.recipeSlug));
    for (const mealType of ['breakfast', 'lunch', 'dinner'] as const) {
      if (taken.has(`${date}|${mealType}`)) continue;
      const ranked = rankRecipes(recipes, mealType, { ...ctx, planned }, date).filter((s) => !dayUsed.has(s.recipe.slug));
      // Each earlier use this week costs 4 points, so variety wins unless a dish is far better.
      const adjusted = (s: Scored) => s.score - 4 * (weekUse.get(s.recipe.slug) ?? 0) + reuse(s.recipe) - (avoid.has(s.recipe.slug) ? 3 : 0);
      const best = ranked.sort((a, b) => adjusted(b) - adjusted(a) || a.recipe.slug.localeCompare(b.recipe.slug))[0];
      if (!best) continue;
      const entry = { date, mealType, recipeSlug: best.recipe.slug, servings };
      out.push(entry);
      planned.push(entry);
      dayUsed.add(best.recipe.slug);
      weekUse.set(best.recipe.slug, (weekUse.get(best.recipe.slug) ?? 0) + 1);
      addFresh(best.recipe.slug);
    }
  }
  return out;
}

/** In nearly every Indian dish, so sharing them says nothing about reuse. */
const COMMON_FRESH = new Set(['onion', 'tomato', 'ginger', 'garlic', 'green_chili', 'coriander_leaves', 'curry_leaves', 'lemon']);

/**
 * "Regenerate": a fresh plan for every slot from `fromDate` on. Meals before `fromDate` stay and
 * count towards variety. Returns which entries to remove and which to add; apps add first, then
 * remove, so a failed request never leaves the week emptier than before.
 */
export function regeneratePlan<E extends PlanEntryInput & { id: number }>(
  existing: readonly E[],
  recipes: readonly Recipe[],
  start: string,
  fromDate: string,
  ctx: RecommendationContext,
  servings: number,
): { remove: E[]; add: PlanEntryInput[] } {
  const remove = existing.filter((e) => e.date >= fromDate);
  const kept = existing.filter((e) => e.date < fromDate);
  // Steer away from the dishes being replaced, so regenerating really changes the week.
  const next = planSuggestions(kept, recipes, start, fromDate, ctx, servings, new Set(remove.map((e) => e.recipeSlug)));
  // A meal that comes out the same stays as it is (with its servings): neither removed nor re-added.
  const key = (e: PlanEntryInput) => `${e.date}|${e.mealType}|${e.recipeSlug}`;
  const nextKeys = new Set(next.map(key));
  const oldKeys = new Set(remove.map(key));
  return { remove: remove.filter((e) => !nextKeys.has(key(e))), add: next.filter((e) => !oldKeys.has(key(e))) };
}

/** One-tap "suggest another" for a planned meal: the best safe alternative not already that day. */
export function suggestReplacement(entry: PlanEntryInput, existing: readonly PlanEntryInput[], recipes: readonly Recipe[], ctx: RecommendationContext, skip = 0): Recipe | undefined {
  const sameDay = new Set(existing.filter((e) => e.date === entry.date).map((e) => e.recipeSlug));
  const ranked = rankRecipes(recipes, entry.mealType, { ...ctx, planned: existing }, entry.date).filter((s) => !sameDay.has(s.recipe.slug));
  return ranked.length ? ranked[skip % ranked.length]!.recipe : undefined;
}

// ---------------------------------------------------------------------------
// Pinning: keep today's picks stable; "show me something else" per slot.
// Apps store `PinnedPicks` (per user, per day) on the device.
// ---------------------------------------------------------------------------

/** For each slot, slugs shown today in order; the last one is the current pick. */
export type PinnedPicks = Partial<Record<PickSlot, string[]>>;

function bestFor(recipes: readonly Recipe[], ctx: RecommendationContext, dateKey: string, slot: PickSlot, exclude: ReadonlySet<string>): Scored | undefined {
  const avoid = yesterdaysPicks(recipes, ctx, dateKey);
  return rankRecipes(recipes, slot, ctx, dateKey)
    .map((s) => (avoid.has(s.recipe.slug) ? { ...s, score: s.score - 2 } : s))
    .sort((a, b) => b.score - a.score || a.recipe.slug.localeCompare(b.recipe.slug))
    .find((s) => !exclude.has(s.recipe.slug));
}

/**
 * Today's picks honouring what was already shown. A pinned pick is kept only while
 * it is still safe for the user; otherwise a new one is chosen.
 */
export function resolvePicks(
  recipes: readonly Recipe[],
  ctx: RecommendationContext,
  dateKey: string,
  pinned: PinnedPicks,
): { picks: PersonalPicks; pinned: PinnedPicks } {
  const fresh = personalPicks(recipes, ctx, dateKey);
  const picks: PersonalPicks = {};
  const next: PinnedPicks = {};
  const used = new Set<string>();
  for (const slot of PICK_SLOTS) {
    const ranking = rankRecipes(recipes, slot, ctx, dateKey);
    const current = pinned[slot]?.at(-1);
    let chosen = current ? ranking.find((s) => s.recipe.slug === current && !used.has(current)) : undefined;
    chosen ??= fresh[slot] && !used.has(fresh[slot]!.recipe.slug) ? fresh[slot] : bestFor(recipes, ctx, dateKey, slot, used);
    if (!chosen) continue;
    picks[slot] = chosen;
    used.add(chosen.recipe.slug);
    const history = (pinned[slot] ?? []).filter((s) => s !== chosen!.recipe.slug);
    next[slot] = [...history, chosen.recipe.slug];
  }
  return { picks, pinned: next };
}

/** "Show me something else" for one slot: the best recipe not yet shown today. */
export function refreshPick(
  recipes: readonly Recipe[],
  ctx: RecommendationContext,
  dateKey: string,
  pinned: PinnedPicks,
  slot: PickSlot,
): PinnedPicks {
  const others = new Set(PICK_SLOTS.filter((s) => s !== slot).map((s) => pinned[s]?.at(-1)).filter((s): s is string => !!s));
  const shown = new Set(pinned[slot] ?? []);
  let pick = bestFor(recipes, ctx, dateKey, slot, new Set([...others, ...shown]));
  // Everything has been shown once: start the cycle again.
  if (!pick) pick = bestFor(recipes, ctx, dateKey, slot, new Set([...others, ...(pinned[slot]?.slice(-1) ?? [])]));
  if (!pick) return pinned;
  const history = pick && shown.has(pick.recipe.slug) ? [] : [...(pinned[slot] ?? [])];
  return { ...pinned, [slot]: [...history, pick.recipe.slug] };
}

/** Current hour (0–23) in India, where the app's day starts and ends. */
export const indiaHour = (now: Date = new Date()): number =>
  Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).format(now)) % 24;

export type DayPart = 'morning' | 'midday' | 'evening' | 'night';

/** Part of the day for an hour (0–23, India time): morning 4–10, midday 11–15, evening 16–18, night 19–3. */
export function dayPart(hour: number): DayPart {
  if (hour >= 4 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 16) return 'midday';
  if (hour >= 16 && hour < 19) return 'evening';
  return 'night';
}

/**
 * Today's Plate: which pick is the hero. Breakfast before 11 am; otherwise the main
 * matching the user's diet (non-veg first for non-vegetarians), then the rest.
 */
export function plateOrder(hour: number, diet?: ReturnType<typeof primaryDiet> | null): PickSlot[] {
  const mains: PickSlot[] = diet === 'non_vegetarian' || diet === 'pescatarian' ? ['nonVeg', 'veg'] : ['veg', 'nonVeg'];
  return dayPart(hour) === 'morning' ? ['breakfast', ...mains] : [...mains, 'breakfast'];
}
