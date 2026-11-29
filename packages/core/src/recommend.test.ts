import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE, type Profile } from './profile';
import type { Recipe } from './recipe';
import { personalPicks, planSuggestions, rankRecipes, scoreRecipe, type RecommendationContext } from './recommend';

const r = (slug: string, o: Partial<Recipe> = {}): Recipe =>
  ({
    slug, title: slug, cuisine: 'north_indian', mealTypes: ['lunch', 'dinner'], totalMinutes: 30, diet: 'vegetarian', costBand: 'low',
    healthTags: [], allergens: [], allergensReviewed: true, jainFriendly: false, ingredients: [], ingredientIds: [], ...o,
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
    const c = ctx({ diet: 'vegetarian', allergies: ['peanuts'], allergyDataConsent: true, cuisines: ['gujarati'] }, { saved: new Set(['chicken', 'peanut', 'draft']) });
    expect(rankRecipes([chicken, peanut, draft, r('dal')], 'nonVeg', c, DAY)).toEqual([]);
    expect(rankRecipes([chicken, peanut, draft, r('dal')], 'veg', c, DAY).map((s) => s.recipe.slug)).toEqual(['dal']);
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
    expect(personalPicks(recipes, ctx({ diet: 'vegetarian' }), DAY).nonVeg).toBeUndefined();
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
    const res = resolvePicks(recipes, ctx({ diet: 'vegetarian' }), DAY, pinned);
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
