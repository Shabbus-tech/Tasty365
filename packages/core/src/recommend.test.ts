import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE, type Profile } from './profile';
import type { Recipe } from './recipe';
import { dayPart, indiaHour, personalPicks, planSuggestions, plateOrder, rankRecipes, scoreRecipe, type RecommendationContext } from './recommend';

const r = (slug: string, o: Partial<Recipe> = {}): Recipe =>
  ({
    slug, title: slug, cuisine: 'north_indian', mealTypes: ['lunch', 'dinner'], totalMinutes: 30, diet: 'vegetarian', costBand: 'low',
    healthTags: [], allergens: [], allergensReviewed: true, ingredients: [], ingredientIds: [], difficulty: 'easy', lifestyle: [],
    equipment: { uses: ['stove'], essential: ['stove'] }, vegetableCount: 0, hasAddedSugar: false, chilliIngredients: [], ...o,
  }) as unknown as Recipe;

const ctx = (profile: Partial<Profile> = {}, o: Partial<RecommendationContext> = {}): RecommendationContext => ({
  profile: { ...DEFAULT_PROFILE, cookingTime: 'any', budget: 'high', ...profile },
  history: [],
  saved: new Set(),
  planned: [],
  ...o,
});
const DAY = '2026-12-02';
const top = (recipes: Recipe[], c: RecommendationContext, slot: Parameters<typeof rankRecipes>[1] = 'veg') => rankRecipes(recipes, slot, c, DAY)[0]!.recipe.slug;

describe('scoreRecipe rules', () => {
  it('favours preferred cuisines and explains why', () => {
    const recipes = [r('punjabi', { cuisine: 'punjabi' }), r('gujarati', { cuisine: 'gujarati' })];
    expect(top(recipes, ctx({ cuisines: ['gujarati'] }))).toBe('gujarati');
    expect(scoreRecipe(recipes[1]!, ctx({ cuisines: ['gujarati'] }), DAY).reasons).toContain('You like Gujarati food');
  });
  it('favours recipes matching goals', () => {
    const recipes = [r('plain'), r('protein', { healthTags: ['high_protein'] })];
    expect(top(recipes, ctx({ goals: ['higher_protein'] }))).toBe('protein');
    expect(scoreRecipe(recipes[1]!, ctx({ goals: ['higher_protein'] }), DAY).reasons[0]).toBe('High protein, for your goal');
  });
  it('follows the main food focus from sign-up, by published nutrition rules', () => {
    const nut = (kcal: number, protein: number, fibre: number) => ({ nutrition: { perServing: { kcal, protein, fibre } } }) as unknown as Partial<Recipe>;
    const light = r('light', { ...nut(320, 15, 6) });
    const hearty = r('hearty', { ...nut(560, 25, 6) });
    const plain = r('plain', { ...nut(300, 6, 2) });
    const comfort = r('comfort', { ...nut(300, 6, 2), dishType: 'curry' });
    const balanced = r('balanced', { ...nut(300, 6, 2), healthTags: ['balanced'] });
    const all = [plain, light, hearty, comfort, balanced];
    expect(top(all, ctx({ foodFocuses: ['lose_weight'] }))).toBe('light');
    expect(scoreRecipe(light, ctx({ foodFocuses: ['lose_weight'] }), DAY).reasons[0]).toBe('Lighter meal: 320 kcal, 15 g protein');
    expect(top(all, ctx({ foodFocuses: ['gain_weight'] }))).toBe('hearty');
    expect(scoreRecipe(hearty, ctx({ foodFocuses: ['gain_weight'] }), DAY).reasons[0]).toBe('Hearty meal: 560 kcal, 25 g protein');
    expect(top(all, ctx({ foodFocuses: ['healthy'] }))).toBe('balanced');
    expect(top(all, ctx({ foodFocuses: ['tasty'] }))).toBe('comfort');
  });

  it('favours vegetarian dishes for non-vegetarians who also chose vegetarian', () => {
    const chicken = r('chicken', { diet: 'non_vegetarian' });
    const dal = r('dal', { diet: 'vegetarian' });
    const mixed = ctx({ diets: ['vegetarian', 'non_vegetarian'] });
    expect(scoreRecipe(dal, mixed, DAY).reasons).toContain('Fits your vegetarian choice');
    expect(scoreRecipe(dal, mixed, DAY).score).toBeGreaterThan(scoreRecipe(dal, ctx({ diets: ['non_vegetarian'] }), DAY).score);
    expect(scoreRecipe(chicken, mixed, DAY).reasons).not.toContain('Fits your vegetarian choice');
  });
  it('never words a reason as a weight outcome', () => {
    const recipes = [r('a', { nutrition: { perServing: { kcal: 320, protein: 15, fibre: 6 } } } as unknown as Partial<Recipe>), r('b', { dishType: 'curry', nutrition: { perServing: { kcal: 600, protein: 30, fibre: 6 } } } as unknown as Partial<Recipe>)];
    for (const foodFocus of ['lose_weight', 'gain_weight', 'healthy', 'tasty'] as const)
      for (const x of recipes) for (const reason of scoreRecipe(x, ctx({ foodFocuses: [foodFocus] }), DAY).reasons) expect(reason).not.toMatch(/weight|slim|burn/i);
  });
  it('respects cooking time', () => {
    const recipes = [r('slow', { totalMinutes: 70 }), r('quick', { totalMinutes: 12 })];
    expect(top(recipes, ctx({ cookingTime: 'under_15' }))).toBe('quick');
    expect(scoreRecipe(recipes[1]!, ctx({ cookingTime: 'under_15' }), DAY).reasons).toContain('Ready in 12 min');
  });
  it('respects budget', () => {
    expect(top([r('pricey', { costBand: 'high' }), r('cheap', { costBand: 'low' })], ctx({ budget: 'low' }))).toBe('cheap');
  });
  it('pushes disliked ingredients to the bottom', () => {
    const karela = r('karela-sabzi', { ingredients: [{ name: 'Karela (bitter gourd)' }] as Recipe['ingredients'], cuisine: 'gujarati' });
    const ranked = rankRecipes([karela, r('other')], 'veg', ctx({ dislikedIngredients: ['karela'], cuisines: ['gujarati'] }), DAY);
    expect(ranked[0]!.recipe.slug).toBe('other');
  });
  it('rewards saved and well-rated recipes, but avoids ones cooked recently', () => {
    const recipes = [r('a'), r('b')];
    expect(top(recipes, ctx({}, { saved: new Set(['b']) }))).toBe('b');
    expect(top(recipes, ctx({}, { history: [{ slug: 'a', cookedOn: '2026-11-01', rating: 5 }] }))).toBe('a');
    expect(scoreRecipe(recipes[0]!, ctx({}, { history: [{ slug: 'a', cookedOn: '2026-11-01', rating: 5 }] }), DAY).reasons).toContain('You rated it 5★');
    expect(top(recipes, ctx({}, { saved: new Set(['b']), history: [{ slug: 'b', cookedOn: '2026-12-01', rating: null }] }))).toBe('a');
  });
  it('avoids recipes planned in the next few days', () => {
    expect(top([r('a'), r('b')], ctx({}, { planned: [{ date: '2026-12-03', mealType: 'dinner', recipeSlug: 'a', servings: 2 }] }))).toBe('b');
  });
});

describe('safety is a hard filter', () => {
  it('never ranks unsafe recipes, whatever the score', () => {
    const chicken = r('chicken', { diet: 'non_vegetarian', cuisine: 'gujarati', healthTags: ['high_protein'] });
    const peanut = r('peanut', { allergens: ['peanuts'] });
    const draft = r('draft', { allergensReviewed: false });
    const c = ctx({ diets: ['vegetarian'], allergies: ['peanuts'], allergyDataConsent: true, cuisines: ['gujarati'] }, { saved: new Set(['chicken', 'peanut', 'draft']) });
    expect(rankRecipes([chicken, peanut, draft, r('dal')], 'nonVeg', c, DAY)).toEqual([]);
    expect(rankRecipes([chicken, peanut, draft, r('dal')], 'veg', c, DAY).map((s) => s.recipe.slug).sort()).toEqual(['dal', 'draft']); // unreviewed drafts show with a warning
  });
});

describe('personalPicks', () => {
  const recipes = [
    r('v1', { cuisine: 'gujarati' }), r('v2'), r('v3'),
    r('nv1', { diet: 'non_vegetarian' }), r('nv2', { diet: 'pescatarian' }),
    r('b1', { mealTypes: ['breakfast'] }), r('b2', { mealTypes: ['breakfast'] }),
  ];
  it('picks one per slot, with no duplicates', () => {
    const p = personalPicks(recipes, ctx({ cuisines: ['gujarati'] }), DAY);
    expect(p.veg?.recipe.slug).toMatch(/^v/);
    expect(p.nonVeg?.recipe.slug).toMatch(/^nv/);
    expect(p.breakfast?.recipe.slug).toMatch(/^b/);
  });
  it('is stable for the same inputs', () => {
    expect(personalPicks(recipes, ctx(), DAY)).toEqual(personalPicks(recipes, ctx(), DAY));
  });
  it('"show me something else" moves down the ranking', () => {
    const a = personalPicks(recipes, ctx(), DAY).veg!.recipe.slug;
    const b = personalPicks(recipes, ctx(), DAY, { veg: 1 }).veg!.recipe.slug;
    expect(b).not.toBe(a);
  });
  it('omits the non-veg slot for vegetarians', () => {
    expect(personalPicks(recipes, ctx({ diets: ['vegetarian'] }), DAY).nonVeg).toBeUndefined();
  });
  it('changes from day to day', () => {
    const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].map((d) => personalPicks(recipes, ctx(), d).veg!.recipe.slug);
    expect(new Set(days).size).toBeGreaterThan(1);
    for (let i = 1; i < days.length; i++) expect(days[i]).not.toBe(days[i - 1]);
  });
});

describe('planSuggestions', () => {
  const recipes = [r('v1', { cuisine: 'gujarati' }), r('v2'), r('v3'), r('v4'), r('b1', { mealTypes: ['breakfast'] }), r('b2', { mealTypes: ['breakfast'] })];
  it('fills empty slots from the given date, no same-day repeats, spreading dishes across the week', () => {
    const out = planSuggestions([{ date: '2026-12-02', mealType: 'lunch', recipeSlug: 'v1', servings: 2 }], recipes, '2026-11-30', '2026-12-02', ctx({ cuisines: ['gujarati'] }), 3);
    expect(out.every((e) => e.date >= '2026-12-02' && e.servings === 3)).toBe(true);
    expect(out.find((e) => e.date === '2026-12-02' && e.mealType === 'lunch')).toBeUndefined();
    for (const d of ['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']) {
      const day = [...out, { date: '2026-12-02', recipeSlug: 'v1' }].filter((e) => e.date === d).map((e) => e.recipeSlug);
      expect(new Set(day).size, d).toBe(day.length);
    }
    const mains = out.filter((e) => e.mealType !== 'breakfast').map((e) => e.recipeSlug);
    const counts = Object.values(mains.reduce<Record<string, number>>((m, s) => ({ ...m, [s]: (m[s] ?? 0) + 1 }), {}));
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
  });
});

describe('ingredient reuse', () => {
  const ing = (id: string, aisle = 'vegetables') => ({ ingredient: id, aisle, quantity: 1, unit: 'piece', optional: false });
  it('prefers a dish that reuses fresh ingredients already planned this week', () => {
    const recipes = [
      r('spinach-dal', { ingredients: [ing('spinach'), ing('paneer', 'dairy_eggs')] as never }),
      r('aaa-other', { ingredients: [ing('okra')] as never }),
      r('palak-paneer', { ingredients: [ing('spinach'), ing('paneer', 'dairy_eggs')] as never }),
    ];
    const existing = [{ date: '2026-11-30', mealType: 'lunch' as const, recipeSlug: 'spinach-dal', servings: 2 }];
    const out = planSuggestions(existing, recipes, '2026-11-30', '2026-11-30', ctx(), 2);
    expect(out.find((e) => e.date === '2026-11-30' && e.mealType === 'dinner')!.recipeSlug).toBe('palak-paneer');
  });
});

import { refreshPick, resolvePicks } from './recommend';
describe('pinned picks', () => {
  const recipes = [r('v1'), r('v2'), r('v3'), r('nv1', { diet: 'non_vegetarian' }), r('b1', { mealTypes: ['breakfast'] })];
  it('pins the first picks and keeps them on later loads', () => {
    const first = resolvePicks(recipes, ctx(), DAY, {});
    expect(first.pinned.veg).toHaveLength(1);
    // Inputs change during the day (e.g. something gets saved), the pick stays.
    const again = resolvePicks(recipes, ctx({}, { saved: new Set(['v3', 'v2', 'v1'].filter((s) => s !== first.pinned.veg![0])) }), DAY, first.pinned);
    expect(again.picks.veg!.recipe.slug).toBe(first.pinned.veg![0]);
  });
  it('drops a pinned pick that is no longer safe', () => {
    const pinned = { nonVeg: ['nv1'], veg: ['v1'] };
    const res = resolvePicks(recipes, ctx({ diets: ['vegetarian'] }), DAY, pinned);
    expect(res.picks.nonVeg).toBeUndefined();
    expect(res.picks.veg!.recipe.slug).toBe('v1');
  });
  it('refresh cycles through every option before repeating, without touching other slots', () => {
    let pinned = resolvePicks(recipes, ctx(), DAY, {}).pinned;
    const seen = [pinned.veg!.at(-1)];
    for (let i = 0; i < 2; i++) {
      pinned = refreshPick(recipes, ctx(), DAY, pinned, 'veg');
      seen.push(pinned.veg!.at(-1));
    }
    expect(new Set(seen).size).toBe(3);
    const breakfast = pinned.breakfast;
    pinned = refreshPick(recipes, ctx(), DAY, pinned, 'veg');
    expect(seen).toContain(pinned.veg!.at(-1));
    expect(pinned.breakfast).toEqual(breakfast);
  });
});

describe('onboarding preferences in ranking', () => {
  const date = '2026-12-01';
  const score = (recipe: Recipe, profile: Partial<Profile>) => scoreRecipe(recipe, ctx(profile), date).score;

  it('new goals use measurable recipe facts', () => {
    const veg = r('veg', { vegetableCount: 4 });
    expect(score(veg, { goals: ['more_vegetables'] })).toBeGreaterThan(score(r('plain'), { goals: ['more_vegetables'] }) + 1);
    expect(score(r('sweet', { hasAddedSugar: true }), { goals: ['less_added_sugar'] })).toBeLessThan(score(r('nosugar'), { goals: ['less_added_sugar'] }));
    expect(score(r('fibre', { healthTags: ['high_fibre'] }), { goals: ['more_fibre'] })).toBeGreaterThan(score(r('plain'), { goals: ['more_fibre'] }) + 2);
  });

  it('prefers recipes the user has the equipment for (but only when they told us)', () => {
    const oven = r('bake', { equipment: { uses: ['oven'], essential: ['oven'] } });
    expect(score(oven, { kitchenEquipment: ['gas_stove'] })).toBeLessThan(score(r('pan'), { kitchenEquipment: ['gas_stove'] }) - 2);
    expect(Math.abs(score(oven, {}) - score(r('pan'), {}))).toBeLessThan(1);
  });

  it('beginners get easier recipes first; goals outrank cuisine', () => {
    expect(score(r('easy'), { cookingSkill: 'beginner' })).toBeGreaterThan(score(r('hard', { difficulty: 'hard' }), { cookingSkill: 'beginner' }) + 3);
    const cuisineMatch = r('c', { cuisine: 'andhra' });
    const goalMatch = r('g', { healthTags: ['high_protein'] });
    const prefs = { cuisines: ['andhra' as const], goals: ['higher_protein' as const] };
    expect(score(goalMatch, prefs)).toBeGreaterThan(score(cuisineMatch, prefs));
  });

  it('dislikes match whole words via aliases', () => {
    const brinjal = r('bharta', { ingredients: [{ name: 'Baingan (eggplant)', aliases: ['brinjal'] }] as Recipe['ingredients'] });
    expect(score(brinjal, { dislikedIngredients: ['brinjal'] })).toBeLessThan(score(r('x'), { dislikedIngredients: ['brinjal'] }) - 5);
    expect(score(brinjal, { dislikedIngredients: ['egg'] })).toBeGreaterThan(score(r('x'), { dislikedIngredients: ['egg'] }) - 1);
  });
});

describe('cuisines to avoid and Today\'s Plate', () => {
  it('avoided cuisines sink in the picks (but are not hidden)', () => {
    const mex = r('tacos', { cuisine: 'mexican' });
    expect(scoreRecipe(mex, ctx({ avoidCuisines: ['mexican'] }), '2026-12-01').score).toBeLessThan(scoreRecipe(r('x'), ctx({ avoidCuisines: ['mexican'] }), '2026-12-01').score - 3);
  });
  it('breakfast leads in the morning; the main matches the diet otherwise', () => {
    expect(plateOrder(8, 'vegetarian')[0]).toBe('breakfast');
    expect(plateOrder(13, 'vegetarian')[0]).toBe('veg');
    expect(plateOrder(19, 'non_vegetarian')[0]).toBe('nonVeg');
    expect(plateOrder(19, null)).toEqual(['veg', 'nonVeg', 'breakfast']);
    expect(plateOrder(2, 'vegetarian')[0]).toBe('veg');
  });
});

describe('dayPart', () => {
  it('splits the India day into morning, midday, evening and night', () => {
    expect(indiaHour(new Date('2026-12-05T02:00:00Z'))).toBe(7); // 07:30 IST
    expect([3, 4, 10, 11, 15, 16, 18, 19, 23].map(dayPart)).toEqual(['night', 'morning', 'morning', 'midday', 'midday', 'evening', 'evening', 'night', 'night']);
  });
});
