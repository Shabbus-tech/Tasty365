import { describe, expect, it } from 'vitest';
import { HEARTY_MEAL, LIGHTER_MEAL, SMART_COLLECTIONS, dailyPicks, discoverRecipes, isHeartyMeal, isLighterMeal, localDateKey, matchesQuery } from './discover';
import type { Recipe } from './recipe';

const r = (slug: string, o: Partial<Recipe> = {}): Recipe =>
  ({
    slug,
    title: slug,
    description: '',
    cuisine: 'north_indian',
    mealTypes: ['lunch'],
    totalMinutes: 30,
    diet: 'vegetarian',
    allergens: [],
    allergensReviewed: true,
    healthTags: [],
    ingredients: [],
    ingredientIds: [],
    ...o,
  }) as unknown as Recipe;

const all = [
  r('dal', { title: 'Masoor Dal', hindiTitle: 'मसूर दाल', ingredients: [{ ingredient: 'masoor', name: 'Red lentils', quantity: 1, unit: 'g' }] as Recipe['ingredients'], healthTags: ['high_fibre'] }),
  r('chicken', { diet: 'non_vegetarian', totalMinutes: 50 }),
  r('fish', { diet: 'pescatarian', cuisine: 'kerala', allergens: ['fish'] }),
  r('rice', { totalMinutes: 20 }),
  r('poha', { mealTypes: ['breakfast'], diet: 'vegan', totalMinutes: 15 }),
  r('peanut-chaat', { mealTypes: ['snack'], allergens: ['peanuts'] }),
  r('draft', { allergensReviewed: false }),
];

describe('search', () => {
  it('matches title, Hindi title and ingredients, case-insensitively', () => {
    expect(matchesQuery(all[0]!, 'MASOOR')).toBe(true);
    expect(matchesQuery(all[0]!, 'मसूर')).toBe(true);
    expect(matchesQuery(all[0]!, 'lentils dal')).toBe(true);
    expect(matchesQuery(all[0]!, 'lentils paneer')).toBe(false);
  });
});

describe('calorie-based collections', () => {
  const n = (kcal: number, protein: number, fibre: number, dishType: Recipe['dishType'] = 'main') =>
    r('x', { dishType, nutrition: { perServing: { kcal, protein, fibre } } } as unknown as Partial<Recipe>);
  it('lighter meals: modest calories with protein and fibre, never a side dish', () => {
    expect(isLighterMeal(n(LIGHTER_MEAL.maxKcal, 12, 4))).toBe(true);
    expect(isLighterMeal(n(LIGHTER_MEAL.maxKcal + 1, 12, 4))).toBe(false);
    expect(isLighterMeal(n(250, 11.9, 8))).toBe(false); // too little protein
    expect(isLighterMeal(n(250, 20, 3.9))).toBe(false); // too little fibre
    expect(isLighterMeal(n(250, 20, 8, 'side'))).toBe(false);
  });
  it('hearty meals: more energy per serving with protein', () => {
    expect(isHeartyMeal(n(HEARTY_MEAL.minKcal, 15, 0))).toBe(true);
    expect(isHeartyMeal(n(HEARTY_MEAL.minKcal - 1, 30, 5))).toBe(false);
    expect(isHeartyMeal(n(700, 14.9, 5))).toBe(false); // calories alone are not enough
    expect(isHeartyMeal(n(300, 20, 8))).toBe(false);
  });
  it('never makes weight-loss or weight-gain claims', () => {
    for (const c of Object.values(SMART_COLLECTIONS)) expect(`${c.label} ${c.hint}`).not.toMatch(/weight|slim|fat loss|burn/i);
  });
});

describe('discoverRecipes', () => {
  it('filters by veg/non-veg, meal, cuisine, time and tag', () => {
    const slugs = (f: Parameters<typeof discoverRecipes>[1]) => discoverRecipes(all, f, null).recipes.map((x) => x.slug);
    expect(slugs({ veg: 'non_veg' })).toEqual(['chicken', 'fish']);
    expect(slugs({ veg: 'veg', mealType: 'breakfast' })).toEqual(['poha']);
    expect(slugs({ veg: 'vegan' })).toEqual(['poha']); // vegetarian recipes (dairy) are excluded
    expect(slugs({ difficulty: 'hard' })).toEqual([]);
    expect(slugs({ cuisine: 'kerala' })).toEqual(['fish']);
    expect(slugs({ maxMinutes: 20 })).toEqual(['rice', 'poha']);
    expect(slugs({ healthTag: 'high_fibre' })).toEqual(['dal']);
  });
  it('always applies user safety constraints and reports how many were hidden', () => {
    const res = discoverRecipes(all, {}, { diet: 'vegetarian', allergies: ['peanuts'], dislikedIngredientIds: [] });
    expect(res.recipes.map((x) => x.slug)).toEqual(['dal', 'rice', 'poha', 'draft']);
    expect(res.hiddenForUser).toBe(3); // chicken, fish, peanut-chaat (unreviewed drafts are shown with a warning)
  });
});

describe('dailyPicks', () => {
  it('is stable for a day and changes the next day', () => {
    const a = dailyPicks(all, '2026-12-01', null);
    expect(dailyPicks(all, '2026-12-01', null)).toEqual(a);
    const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].map((d) => dailyPicks(all, d, null).veg?.slug);
    expect(new Set(days).size).toBeGreaterThan(1);
  });
  it('cycles through every recipe before repeating', () => {
    const pool = ['a', 'b', 'c', 'd', 'e'].map((s) => r(s));
    const seen = Array.from({ length: 5 }, (_, i) => dailyPicks(pool, `2026-12-${String(i + 1).padStart(2, '0')}`, null).veg?.slug);
    expect(new Set(seen).size).toBe(5);
  });
  it('picks veg and non-veg mains and a breakfast', () => {
    const p = dailyPicks(all, '2026-12-01', null);
    expect(['dal', 'rice', 'peanut-chaat', 'draft']).not.toContain(p.nonVeg?.slug);
    expect(['chicken', 'fish']).toContain(p.nonVeg?.slug);
    expect(p.breakfast?.slug).toBe('poha');
  });
  it('gives vegetarians no non-veg pick and never an unsafe recipe', () => {
    for (const d of ['2026-12-01', '2026-12-02', '2026-12-03']) {
      const p = dailyPicks(all, d, { diet: 'vegetarian', allergies: ['peanuts'], dislikedIngredientIds: [] });
      expect(p.nonVeg).toBeUndefined();
      expect(['dal', 'rice', 'draft']).toContain(p.veg?.slug); // never peanut-chaat
    }
  });
});

describe('localDateKey', () => {
  it('uses Indian time by default', () => {
    // 20:00 UTC on 1 Dec is 01:30 IST on 2 Dec
    expect(localDateKey(new Date('2026-12-01T20:00:00Z'))).toBe('2026-12-02');
    expect(localDateKey(new Date('2026-12-01T20:00:00Z'), 'UTC')).toBe('2026-12-01');
  });
});

import { RECIPE_SORT_KEYS, sortRecipes } from './discover';
describe('sortRecipes', () => {
  const mk = (slug: string, title: string, mins: number, kcal: number, protein: number) =>
    ({ slug, title, totalMinutes: mins, nutrition: { perServing: { kcal, protein } } }) as unknown as Recipe;
  const list = [mk('a', 'Aloo', 40, 300, 8), mk('b', 'Bhindi', 20, 200, 5), mk('c', 'Chana', 20, 450, 18)];
  const slugs = (rs: Recipe[]) => rs.map((r) => r.slug);
  it('sorts by time, protein and calories, ties by title', () => {
    expect(slugs(sortRecipes(list, 'quickest'))).toEqual(['b', 'c', 'a']);
    expect(slugs(sortRecipes(list, 'protein'))).toEqual(['c', 'a', 'b']);
    expect(slugs(sortRecipes(list, 'calories'))).toEqual(['b', 'a', 'c']);
    expect(slugs(sortRecipes(list, 'az'))).toEqual(['a', 'b', 'c']);
  });
  it('newest uses the publishing order and never mutates the input', () => {
    const order = new Map([['a', 0], ['b', 2], ['c', 1]]);
    expect(slugs(sortRecipes(list, 'newest', order))).toEqual(['b', 'c', 'a']);
    expect(slugs(list)).toEqual(['a', 'b', 'c']);
  });
  it('offers no popularity sort without real data', () => {
    expect(RECIPE_SORT_KEYS).not.toContain('popular');
  });
});

describe('sugar collections', () => {
  const s = (sugar: number, o: Partial<Recipe> = {}) =>
    r('x', { nutrition: { perServing: { sugar }, incomplete: [] } as unknown as Recipe['nutrition'], ingredients: [], ...o });
  it('lower sugar uses derived sugar per serving, never incomplete data', () => {
    expect(SMART_COLLECTIONS.lower_sugar.match(s(5))).toBe(true);
    expect(SMART_COLLECTIONS.lower_sugar.match(s(5.1))).toBe(false);
    expect(SMART_COLLECTIONS.lower_sugar.match(s(1, { nutrition: { perServing: { sugar: 1 }, incomplete: ['sugar'] } as unknown as Recipe['nutrition'] }))).toBe(false);
  });
  it('no added sugar means no sweetener ingredient', () => {
    expect(SMART_COLLECTIONS.no_added_sugar.match(s(9))).toBe(true);
    for (const ingredient of ['sugar', 'jaggery', 'honey', 'dates'])
      expect(SMART_COLLECTIONS.no_added_sugar.match(s(9, { ingredients: [{ ingredient, name: ingredient }] as Recipe['ingredients'] }))).toBe(false);
  });
});
