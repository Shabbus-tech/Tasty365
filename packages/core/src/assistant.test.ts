import { describe, expect, it } from 'vitest';
import { NUTRITION_BROWSE_LINKS, answerFromRecipes, parseQuestion, recipeDatabaseProvider, searchDestination } from './assistant';
import { SMART_COLLECTIONS } from './discover';
import { HEALTH_TAG_RULES } from './nutrition';
import type { Recipe } from './recipe';

const ING = new Map([
  ['paneer', { name: 'Paneer', hindi: 'पनीर' }],
  ['spinach', { name: 'Spinach', aliases: ['palak'] }],
  ['toor_dal', { name: 'Toor dal', aliases: ['arhar dal'] }],
  ['peanuts', { name: 'Peanuts', aliases: ['moongphali'] }],
]);

const line = (ingredient: string, name: string) => ({ ingredient, name, quantity: 100, unit: 'g', aisle: 'produce' });
const r = (slug: string, o: Partial<Recipe> = {}): Recipe =>
  ({
    slug,
    title: slug,
    description: '',
    cuisine: 'north_indian',
    mealTypes: ['dinner'],
    totalMinutes: 30,
    diet: 'vegetarian',
    difficulty: 'easy',
    allergens: [],
    allergensReviewed: true,
    healthTags: [],
    proteins: [],
    lifestyle: [],
    steps: [],
    ingredients: [],
    ingredientIds: [],
    nutrition: { perServing: { kcal: 300, protein: 10, fibre: 3 } },
    ...o,
  }) as unknown as Recipe;

const ALL = [
  r('palak-paneer', { title: 'Palak Paneer', totalMinutes: 35, ingredients: [line('paneer', 'Paneer'), line('spinach', 'Spinach')] as never, allergens: ['dairy'], healthTags: ['high_protein'], nutrition: { perServing: { kcal: 320, protein: 18, fibre: 4 } } as never }),
  r('paneer-bhurji', { title: 'Paneer Bhurji', mealTypes: ['breakfast'], totalMinutes: 15, ingredients: [line('paneer', 'Paneer')] as never, allergens: ['dairy'], healthTags: ['high_protein'], nutrition: { perServing: { kcal: 280, protein: 20, fibre: 2 } } as never }),
  r('dal-tadka', { title: 'Dal Tadka', totalMinutes: 25, ingredients: [line('toor_dal', 'Toor dal')] as never, healthTags: ['high_fibre'] }),
  r('meen-curry', { title: 'Meen Curry', cuisine: 'kerala', diet: 'pescatarian', proteins: ['fish'], dishType: 'curry', allergens: ['fish'] }),
  r('chicken-curry', { title: 'Chicken Curry', diet: 'non_vegetarian', proteins: ['chicken'], dishType: 'curry', totalMinutes: 50 }),
  r('peanut-chaat', { title: 'Peanut Chaat', mealTypes: ['snack'], ingredients: [line('peanuts', 'Peanuts')] as never, allergens: ['peanuts'] }),
  r('biryani', { title: 'Veg Biryani', totalMinutes: 60 }),
];

describe('parseQuestion', () => {
  it('reads meal, time, diet and health words', () => {
    const i = parseQuestion('Quick vegetarian dinner under 20 mins, high protein please', ING);
    expect(i.topic).toBe('recipes');
    expect(i.filters).toEqual({ mealType: 'dinner', maxMinutes: 20, veg: 'veg', healthTag: 'high_protein' });
    expect(i.understood).toEqual(['Dinner', 'Ready in 20 min or less', 'Vegetarian', 'High protein']);
    expect(i.leftover).toBe('');
  });

  it('“quick” alone means 30 minutes; half an hour too', () => {
    expect(parseQuestion('something quick', ING).filters.maxMinutes).toBe(30);
    expect(parseQuestion('lunch in half an hour', ING).filters).toEqual({ mealType: 'lunch', maxMinutes: 30 });
  });

  it('finds ingredients by name, Hindi name and alias, longest first', () => {
    const i = parseQuestion('What can I make with पनीर and palak? Also arhar dal', ING);
    expect(i.ingredients).toEqual(['paneer', 'spinach', 'toor_dal']);
    expect(i.understood).toContain('With toor dal');
  });

  it('non-veg, proteins, cuisines and dishes', () => {
    expect(parseQuestion('Kerala fish curry', ING).filters).toEqual({ protein: 'fish', cuisine: 'kerala', dishType: 'curry' });
    expect(parseQuestion('non-veg lunch', ING).filters).toEqual({ mealType: 'lunch', veg: 'non_veg' });
    // "egg" inside "eggless" or "eggplant" is not egg.
    expect(parseQuestion('eggless cake', ING).filters.protein).toBeUndefined();
    // A vegetarian asking never gets a meat filter.
    expect(parseQuestion('vegetarian chicken-style curry', ING).filters.protein).toBeUndefined();
  });

  it('light means the published Lighter meals collection, not a weight claim', () => {
    const i = parseQuestion('light lunch for the tiffin', ING);
    expect(i.filters).toEqual({ mealType: 'lunch', collection: 'lighter' });
    expect(i.understood).toEqual(['Lunch', 'Lighter meals']);
  });

  it('spots health and swap questions', () => {
    expect(parseQuestion('What should I eat for diabetes?', ING).topic).toBe('health');
    expect(parseQuestion('dinner to lose weight', ING).topic).toBe('health');
    expect(parseQuestion('What can I use instead of paneer?', ING).topic).toBe('swap');
  });

  it('keeps unknown words for a search', () => {
    expect(parseQuestion('show me biryani recipes', ING).leftover).toBe('biryani');
  });
});

describe('answerFromRecipes', () => {
  it('answers with matching recipes and facts from derived data', () => {
    const a = answerFromRecipes('high protein breakfast', ALL, ING, null);
    expect(a.recipes.map((x) => x.recipe.slug)).toEqual(['paneer-bhurji']);
    expect(a.recipes[0]!.facts).toBe('15 min · 280 kcal · 20 g protein a serving');
    expect(a.source).toBe('recipe_database');
  });

  it('ranks ingredient matches by coverage and lists what is missing', () => {
    const a = answerFromRecipes('I have paneer', ALL, ING, null);
    expect(a.recipes.map((x) => x.recipe.slug)).toEqual(['paneer-bhurji', 'palak-paneer']);
    expect(a.recipes[1]!.missing).toEqual(['Spinach']);
    expect(a.message).toBe('Recipes that use paneer, best match first.');
  });

  it('never suggests a recipe that breaks the diet, allergies or a family member’s needs', () => {
    const user = { diet: 'vegetarian', diets: ['vegetarian'], allergies: ['dairy'], customAllergies: [], dislikedIngredientIds: [] } as never;
    const a = answerFromRecipes('dinner', ALL, ING, user);
    expect(a.recipes.map((x) => x.recipe.slug).sort()).toEqual(['biryani', 'dal-tadka']);
    expect(a.hiddenForUser).toBe(3);
    const family = { diet: 'no_preference', diets: ['no_preference'], allergies: [], customAllergies: [], dislikedIngredientIds: [], others: [{ name: 'Aarav', constraints: { diet: 'no_preference', diets: ['no_preference'], allergies: ['peanuts'], customAllergies: [], dislikedIngredientIds: [] } }] } as never;
    const b = answerFromRecipes('what can I make with peanuts', ALL, ING, family);
    expect(b.recipes).toEqual([]);
    expect(b.hiddenForUser).toBe(1);
  });

  it('medical and weight questions get a safe reply, never advice', () => {
    const a = answerFromRecipes('what should a diabetic eat?', ALL, ING, null);
    expect(a.message).toMatch(/can’t give medical, diet or weight advice/);
    expect(a.recipes).toEqual([]);
    // With something searchable, recipes are still found — by what's in them.
    const b = answerFromRecipes('high protein dinner for weight loss', ALL, ING, null);
    expect(b.message).toMatch(/^I can’t give medical/);
    expect(b.recipes.map((x) => x.recipe.slug)).toEqual(['palak-paneer']);
    expect(b.intent.understood.join(' ')).not.toMatch(/weight/i);
  });

  it('swap questions say swaps are not available yet', () => {
    const a = answerFromRecipes('substitute for toor dal?', ALL, ING, null);
    expect(a.message).toMatch(/^Ingredient swaps aren’t available yet/);
  });

  it('unknown words fall back to the parts that were understood', () => {
    expect(answerFromRecipes('biryani', ALL, ING, null).recipes.map((x) => x.recipe.slug)).toEqual(['biryani']);
    const a = answerFromRecipes('xyzzy dinner under 30 min', ALL, ING, null);
    expect(a.message).toMatch(/^I couldn’t find recipes for “xyzzy”\./);
    expect(a.recipes.map((x) => x.recipe.slug)).toEqual(['dal-tadka', 'meen-curry']);
  });

  it('asks for more when the question has nothing to search', () => {
    expect(answerFromRecipes('hello', ALL, ING, null).recipes).toEqual([]);
    expect(answerFromRecipes('   ', ALL, ING, null).message).toMatch(/^Tell me what you’d like to cook/);
  });

  it('the provider wraps the same answer', async () => {
    const p = recipeDatabaseProvider(ALL, ING);
    expect(p.attribution).toMatch(/No AI is used/);
    expect((await p.answer('biryani', { user: null })).recipes).toHaveLength(1);
  });
});

describe('searchDestination', () => {
  it('sends questions to Ask and plain words to Discover', () => {
    const d = (q: string) => searchDestination(q, ING);
    expect(d('quick vegetarian dinner under 30 minutes')).toBe('ask');
    expect(d('high protein breakfast')).toBe('ask');
    expect(d('what can I make with paneer')).toBe('ask');
    expect(d('dal?')).toBe('ask');
    expect(d('food for diabetes')).toBe('ask');
    expect(d('paneer')).toBe('discover');
    expect(d('chicken curry')).toBe('discover');
    expect(d('biryani')).toBe('discover');
    expect(d('  ')).toBe('discover');
  });
});

describe('desserts', () => {
  it('reads dessert words, but not sweet potato or sweet corn', () => {
    expect(parseQuestion('less sugar dessert', ING).filters).toEqual({ collection: 'lower_sugar', dishType: 'dessert' });
    expect(parseQuestion('something sweet', ING).filters.dishType).toBe('dessert');
    expect(parseQuestion('mithai for diwali', ING).filters.dishType).toBe('dessert');
    expect(parseQuestion('sweet potato chaat', ING).filters.dishType).toBeUndefined();
    expect(parseQuestion('sweet corn soup', ING).filters.dishType).toBe('soup');
  });
});

describe('sugar', () => {
  it('ranks sugar answers by least sugar, incomplete data last', () => {
    const n = (sugar: number, incomplete: string[] = []) => ({ perServing: { kcal: 300, protein: 10, fibre: 3, sugar }, incomplete }) as never;
    const list = [r('sweetish', { nutrition: n(4) }), r('unknown', { nutrition: n(0, ['sugar']) }), r('plain', { nutrition: n(0.5) })];
    expect(answerFromRecipes('no sugar', list, ING, null).recipes.map((x) => x.recipe.slug)).toEqual(['plain', 'sweetish', 'unknown']);
  });

  it('reads less sugar and no sugar as the published collections', () => {
    expect(parseQuestion('dessert with less sugar', ING).filters.collection).toBe('lower_sugar');
    expect(parseQuestion('low sugar breakfast', ING).filters).toEqual({ mealType: 'breakfast', collection: 'lower_sugar' });
    expect(parseQuestion('no sugar snacks', ING).filters).toEqual({ mealType: 'snack', collection: 'no_added_sugar' });
    expect(parseQuestion('sugar-free smoothie', ING).filters).toEqual({ collection: 'no_added_sugar', dishType: 'smoothie' });
    expect(parseQuestion('no added sugar', ING).understood).toEqual(['No added sugar']);
  });
});

describe('NUTRITION_BROWSE_LINKS', () => {
  it('uses real filter values and never names a condition or outcome', () => {
    for (const l of NUTRITION_BROWSE_LINKS) {
      expect(l.label).not.toMatch(/diabet|weight|heart|blood|cure|loss|gain/i);
      if ('tag' in l.params) expect(Object.keys(HEALTH_TAG_RULES)).toContain(l.params.tag);
      if ('col' in l.params) expect(Object.keys(SMART_COLLECTIONS)).toContain(l.params.col);
    }
  });
});
