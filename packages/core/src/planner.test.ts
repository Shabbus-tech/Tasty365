import { describe, expect, it } from 'vitest';
import type { IngredientInfo } from './nutrition';
import {
  addDays,
  buildGroceryList,
  fillWithPicks,
  formatDay,
  formatWeek,
  groceryShareText,
  menuShareText,
  planEntrySchema,
  weekDates,
  weekStart,
  whatsappShareUrl,
} from './planner';
import type { Recipe } from './recipe';
import { MENU_LANGUAGES, MENU_LANGUAGE_CODES } from './menu-languages';
import { MEAL_TYPES } from './vocabulary';

const info = (id: string, o: Partial<IngredientInfo> = {}): IngredientInfo => ({
  id, name: id[0]!.toUpperCase() + id.slice(1), per100g: null, source: null, gramsPer: {}, animal: 'none', aisle: 'vegetables', allergens: [], ...o,
});
const catalogue = new Map<string, IngredientInfo>([
  ['onion', info('onion', { gramsPer: { piece: 110 }, pieceName: 'medium', hindi: 'प्याज' })],
  ['dal', info('dal', { aisle: 'grains_pulses', gramsPer: { cup: 200 } })],
  ['salt', info('salt', { aisle: 'spices_pantry', gramsPer: { tsp: 6 } })],
  ['water', info('water', { aisle: 'none' })],
  ['coriander', info('coriander', { gramsPer: { tbsp: 1, cup: 16 } })],
  ['jeera', info('jeera', { aisle: 'spices_pantry', gramsPer: { tsp: 2.1, tbsp: 6 } })],
]);
const recipe = (slug: string, ingredients: Recipe['ingredients'], o: Partial<Recipe> = {}) =>
  ({ slug, title: slug.toUpperCase(), servings: 2, ingredients, mealTypes: ['lunch'], diet: 'vegetarian', allergensReviewed: true, allergens: [], ingredientIds: [], ...o }) as unknown as Recipe;
const R = new Map<string, Recipe>([
  ['a', recipe('a', [
    { ingredient: 'onion', quantity: 1, unit: 'piece', name: 'Onion' },
    { ingredient: 'dal', quantity: 100, unit: 'g', name: 'Dal' },
    { ingredient: 'salt', quantity: 0.5, unit: 'tsp', name: 'Salt' },
    { ingredient: 'water', quantity: 500, unit: 'ml', name: 'Water' },
    { ingredient: 'coriander', quantity: 1, unit: 'tbsp', name: 'Coriander', optional: true },
  ] as Recipe['ingredients'], { hindiTitle: 'ए' })],
  ['b', recipe('b', [
    { ingredient: 'onion', quantity: 0.5, unit: 'piece', name: 'Onion' },
    { ingredient: 'dal', quantity: 0.5, unit: 'cup', name: 'Dal' },
  ] as Recipe['ingredients'])],
]);
const get = (s: string) => R.get(s);

describe('dates', () => {
  it('weeks start on Monday', () => {
    expect(weekStart('2026-12-03')).toBe('2026-11-30'); // Thursday → Monday
    expect(weekStart('2026-11-30')).toBe('2026-11-30');
    expect(weekStart('2026-12-06')).toBe('2026-11-30'); // Sunday
    expect(weekDates('2026-11-30')).toHaveLength(7);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('formats days and weeks', () => {
    expect(formatDay('2026-12-01')).toBe('Tue 1 Dec');
    expect(formatWeek('2026-12-07')).toBe('7–13 Dec');
    expect(formatWeek('2026-12-28')).toBe('28 Dec – 3 Jan');
  });
});

describe('planEntrySchema', () => {
  it('validates entries', () => {
    expect(planEntrySchema.safeParse({ date: '2026-12-01', mealType: 'lunch', recipeSlug: 'rajma', servings: 4 }).success).toBe(true);
    expect(planEntrySchema.safeParse({ date: '1/12/2026', mealType: 'lunch', recipeSlug: 'rajma', servings: 4 }).success).toBe(false);
    expect(planEntrySchema.safeParse({ date: '2026-12-01', mealType: 'brunch', recipeSlug: 'rajma', servings: 4 }).success).toBe(false);
    expect(planEntrySchema.safeParse({ date: '2026-12-01', mealType: 'lunch', recipeSlug: 'rajma', servings: 0 }).success).toBe(false);
  });
});

describe('buildGroceryList', () => {
  const list = buildGroceryList(
    [
      { date: '2026-12-01', mealType: 'lunch', recipeSlug: 'a', servings: 4 },
      { date: '2026-12-02', mealType: 'dinner', recipeSlug: 'b', servings: 2 },
      { date: '2026-12-03', mealType: 'dinner', recipeSlug: 'gone', servings: 2 },
    ],
    get,
    catalogue,
  );
  const item = (k: string) => list.find((i) => i.key === k)!;
  it('scales and combines same-unit amounts, rounding whole pieces up', () => {
    // 1 onion ×2 (servings 4/2) + 0.5 onion = 2.5 → 3 medium
    expect(item('onion').amount).toBe('3 medium');
    expect(item('onion').forRecipes).toEqual(['A', 'B']);
  });
  it('converts mixed units to grams', () => {
    // 100 g × 2 + ½ cup (100 g) = 300 g
    expect(item('dal').amount).toBe('about 300 g');
  });
  it('skips water and unknown recipes; marks garnish-only items optional', () => {
    expect(list.find((i) => i.key === 'water')).toBeUndefined();
    expect(item('coriander').optional).toBe(true);
    expect(item('onion').optional).toBe(false);
  });
  it('turns big spoon totals into cups or grams', () => {
    const big = buildGroceryList(
      [{ date: '2026-12-01', mealType: 'lunch', recipeSlug: 'herby', servings: 20 }, { date: '2026-12-02', mealType: 'lunch', recipeSlug: 'jeera-heavy', servings: 2 }],
      (s) => (s === 'jeera-heavy' ? recipe('jeera-heavy', [{ ingredient: 'jeera', quantity: 10, unit: 'tbsp', name: 'Jeera' }] as Recipe['ingredients']) : s === 'herby' ? recipe('herby', [
        { ingredient: 'coriander', quantity: 2, unit: 'tbsp', name: 'Coriander' },
        { ingredient: 'jeera', quantity: 1, unit: 'tsp', name: 'Jeera' },
        { ingredient: 'salt', quantity: 0.25, unit: 'tsp', name: 'Salt' },
      ] as Recipe['ingredients']) : undefined),
      catalogue,
    );
    const amt = (k: string) => big.find((i) => i.key === k)!.amount;
    expect(amt('coriander')).toBe('about 1¼ cups'); // 20 tbsp × 1 g = 20 g = 1.25 cups
    expect(amt('jeera')).toBe('about 80 g'); // 10 tsp + 10 tbsp = 21 + 60 g, no cup weight
    expect(amt('salt')).toBe('2½ tsp'); // small totals stay in spoons
  });
  it('orders by aisle with pantry last', () => {
    expect(list.map((i) => i.key)).toEqual(['coriander', 'onion', 'dal', 'salt']);
  });
});

describe('sharing', () => {
  const entries = [
    { date: '2026-12-01', mealType: 'dinner' as const, recipeSlug: 'b', servings: 2 },
    { date: '2026-12-01', mealType: 'lunch' as const, recipeSlug: 'a', servings: 4 },
  ];
  it('writes the menu for the cook in meal order, with Hindi names', () => {
    expect(menuShareText(entries, get, '2026-11-30', 'Tasty365')).toBe(
      '🍽️ *Tasty365 menu: 30 Nov – 6 Dec*\n\n*Tuesday 1 Dec*\nLunch: A (ए) — for 4\nDinner: B — for 2',
    );
  });
  it('writes the menu in Hindi (Hindi dish names first) and Tamil (English dish names)', () => {
    const hi = menuShareText(entries, get, '2026-11-30', 'Tasty365', 'hi');
    expect(hi).toContain('*इस हफ़्ते का मेन्यू: 30 Nov – 6 Dec*');
    expect(hi).toContain('दोपहर का खाना: ए (A) — 4 लोगों के लिए');
    expect(hi).toContain('रात का खाना: B — 2 लोगों के लिए');
    const ta = menuShareText(entries, get, '2026-11-30', 'Tasty365', 'ta');
    expect(ta).toContain('மதிய உணவு: A — 4 பேருக்கு');
    expect(ta).toMatch(/\*[^*]*செவ்வாய்[^*]*\*/); // Tuesday from Intl
  });
  it('has every label in every menu language', () => {
    for (const code of MENU_LANGUAGE_CODES) {
      const L = MENU_LANGUAGES[code];
      expect(Object.keys(L.meals).sort()).toEqual([...MEAL_TYPES].sort());
      expect(L.forPeople(3)).toContain('3');
      expect(L.heading.length).toBeGreaterThan(2);
    }
  });
  it('lists only unticked grocery items plus custom ones', () => {
    const list = buildGroceryList(entries, get, catalogue);
    const text = groceryShareText(list, [{ key: 'c1', label: 'Bread' }], new Set(['salt', 'coriander']), '2026-11-30');
    expect(text).toContain('• Onion (प्याज) — 3 medium');
    expect(text).not.toContain('Salt');
    expect(text).toContain('*Also*\n• Bread');
    const own = groceryShareText(list, [{ key: 'c1', label: 'Bread' }], new Set(), '2026-11-30', new Map([['onion', '1 kg'], ['c1', '2 loaves']]));
    expect(own).toContain('• Onion (प्याज) — 1 kg');
    expect(own).toContain('• Bread — 2 loaves');
  });
  it('builds a WhatsApp link', () => {
    expect(whatsappShareUrl('a b&c')).toBe('https://wa.me/?text=a%20b%26c');
  });
});

describe('fillWithPicks', () => {
  const recipes = [
    recipe('veg1', [], { mealTypes: ['lunch', 'dinner'] }),
    recipe('veg2', [], { mealTypes: ['lunch', 'dinner'] }),
    recipe('nv1', [], { mealTypes: ['dinner'], diet: 'non_vegetarian' }),
    recipe('bf1', [], { mealTypes: ['breakfast'] }),
  ];
  it('fills only empty slots from today onwards', () => {
    const filled = fillWithPicks([{ date: '2026-12-03', mealType: 'lunch', recipeSlug: 'veg1', servings: 2 }], recipes, '2026-11-30', '2026-12-03', null, 3);
    expect(filled.every((e) => e.date >= '2026-12-03')).toBe(true);
    expect(filled.find((e) => e.date === '2026-12-03' && e.mealType === 'lunch')).toBeUndefined();
    expect(filled.filter((e) => e.date === '2026-12-04').map((e) => e.mealType).sort()).toEqual(['breakfast', 'dinner', 'lunch']);
    expect(filled.every((e) => e.servings === 3)).toBe(true);
  });
  it('never repeats a dish on the same day', () => {
    const shared = [recipe('egg', [], { mealTypes: ['breakfast', 'dinner'], diet: 'egg' }), recipe('veg1', [], { mealTypes: ['lunch', 'dinner'] }), recipe('veg2', [], { mealTypes: ['lunch', 'dinner'] })];
    const filled = fillWithPicks([], shared, '2026-11-30', '2026-11-30', null, 2);
    for (const d of weekDates('2026-11-30')) {
      const slugs = filled.filter((e) => e.date === d).map((e) => e.recipeSlug);
      expect(new Set(slugs).size, d).toBe(slugs.length);
    }
  });
  it('never suggests non-veg to vegetarians', () => {
    const filled = fillWithPicks([], recipes, '2026-11-30', '2026-11-30', { diet: 'vegetarian', allergies: [], dislikedIngredientIds: [] }, 2);
    expect(filled.some((e) => e.recipeSlug === 'nv1')).toBe(false);
    expect(filled.length).toBeGreaterThan(7);
  });
});

describe('spoon totals', () => {
  it('shows mid-size spoon totals in tablespoons', () => {
    const list = buildGroceryList(
      [{ date: '2026-12-01', mealType: 'lunch', recipeSlug: 'x', servings: 10 }],
      () => ({ slug: 'x', title: 'X', servings: 1, ingredients: [{ ingredient: 'jeera', quantity: 1, unit: 'tsp', name: 'Jeera' }] }) as unknown as Recipe,
      catalogue,
    );
    expect(list[0]!.amount).toBe('3⅓ tbsp');
  });
});
