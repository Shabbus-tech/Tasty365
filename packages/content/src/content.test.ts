import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FESTIVALS, SEASONS, checkSuitability, cookWith, discoverRecipes, festivalRecipes, isVegDiet, journeySummary, noOnionGarlic, seasonalRecipes, stepIngredients, type Season } from '@tasty365/core';
import { STEP_GAPS } from './step-gaps';
import { ALLOWED_PHOTO_LICENSES, BROWSE_CATEGORIES, HOME_ROWS, INGREDIENTS, INGREDIENT_EMOJI, homeRowsFor, PHOTO_SLUGS, RECIPES, browseQuery, getRecipe, photoCredit, photoFor, pickRecipes } from './index';

describe('ingredient catalogue', () => {
  it('maps every ingredient with nutrition to a USDA record', () => {
    // Ingredients without data (water, or garnishes like sumac) may only ever be optional
    // in recipes, so they can never silently leave a gap in the nutrition.
    const noData = ['water', 'sumac'];
    for (const r of RECIPES) for (const l of r.ingredients) if (l.ingredient === 'sumac') expect(l.optional, `${r.slug}: sumac must be optional`).toBe(true);
    for (const i of INGREDIENTS.values()) {
      if (noData.includes(i.id)) continue;
      expect(i.source?.fdcId, i.id).toBeTypeOf('number');
      expect(i.per100g, i.id).not.toBeNull();
    }
  });
  it('uses plausible gram weights', () => {
    for (const i of INGREDIENTS.values()) {
      const { tsp, tbsp, cup } = i.gramsPer;
      if (tsp !== undefined) expect(tsp, `${i.id} tsp`).toBeGreaterThan(0.5), expect(tsp).toBeLessThan(8);
      if (tbsp !== undefined) expect(tbsp, `${i.id} tbsp`).toBeGreaterThan(0.5), expect(tbsp).toBeLessThan(25);
      if (cup !== undefined) expect(cup, `${i.id} cup`).toBeGreaterThan(10), expect(cup).toBeLessThan(400);
    }
  });
  it('tags known allergen sources', () => {
    expect(INGREDIENTS.get('ghee')!.allergens).toContain('dairy');
    expect(INGREDIENTS.get('sooji')!.allergens).toContain('gluten');
    expect(INGREDIENTS.get('mackerel')!.allergens).toContain('fish');
    expect(INGREDIENTS.get('egg')!.allergens).toContain('eggs');
  });
});

describe('recipes', () => {
  it('lists every recipe file in the index', () => {
    const files = readdirSync(join(__dirname, 'recipes')).filter((f) => !f.startsWith('_')).map((f) => f.replace(/\.ts$/, ''));
    expect(RECIPES.map((r) => r.slug).sort()).toEqual(files.sort());
  });

  it('has unique slugs', () => {
    expect(new Set(RECIPES.map((r) => r.slug)).size).toBe(RECIPES.length);
  });

  it.each(RECIPES.map((r) => [r.slug, r] as const))('%s has sane nutrition', (_slug, r) => {
    const n = r.nutrition.perServing;
    expect(n.kcal).toBeGreaterThan(50);
    expect(n.kcal).toBeLessThan(900);
    // Energy from macros should be close to USDA's reported energy. Fibre counts 2 kcal/g
    // (FAO); USDA uses food-specific factors, so allow 15% or 10 kcal.
    const fromMacros = n.protein * 4 + (n.carbs - n.fibre) * 4 + n.fibre * 2 + n.fat * 9;
    expect(Math.abs(fromMacros - n.kcal)).toBeLessThan(Math.max(10, n.kcal * 0.15));
    expect(n.sodiumMg).toBeLessThan(1500);
    expect(n.satFat).toBeLessThanOrEqual(n.fat);
    expect(n.sugar).toBeLessThanOrEqual(n.carbs);
  });

  it('derives diet from ingredients correctly for known dishes', () => {
    expect(getRecipe('chicken-curry')!.diet).toBe('non_vegetarian');
    expect(getRecipe('kerala-fish-curry')!.diet).toBe('pescatarian');
    expect(getRecipe('egg-bhurji')!.diet).toBe('egg');
    expect(getRecipe('masoor-dal-tadka')!.diet).toBe('vegetarian'); // ghee
    expect(getRecipe('chana-masala')!.diet).toBe('vegan');
  });

  it('derives allergens: upma has gluten, curd rice has dairy, fish curry has fish and coconut', () => {
    expect(getRecipe('vegetable-upma')!.allergens).toContain('gluten');
    expect(getRecipe('curd-rice')!.allergens).toContain('dairy');
    expect(getRecipe('kerala-fish-curry')!.allergens).toEqual(expect.arrayContaining(['fish', 'tree_nuts']));
  });

  it('shows draft recipes to users with allergies unless a derived allergen matches', () => {
    const user = { diet: 'no_preference' as const, allergies: ['peanuts' as const], dislikedIngredientIds: [] };
    for (const r of RECIPES) expect(checkSuitability(r, user).ok, r.slug).toBe(!r.allergens.includes('peanuts'));
  });

  // Regression: users who ticked any allergy once saw no recipes at all.
  it('leaves plenty of recipes for every diet with any single allergy or a custom allergy', () => {
    for (const diet of ['vegan', 'vegetarian', 'eggetarian', 'pescatarian', 'non_vegetarian', 'no_preference'] as const) {
      for (const allergy of ['dairy', 'peanuts', 'tree_nuts', 'eggs', 'fish', 'shellfish', 'soy', 'gluten', 'sesame', 'mustard'] as const) {
        const n = RECIPES.filter((r) => checkSuitability(r, { diet, allergies: [allergy], dislikedIngredientIds: [] }).ok).length;
        expect(n, `${diet} + ${allergy}`).toBeGreaterThanOrEqual(15);
      }
      const custom = RECIPES.filter((r) => checkSuitability(r, { diet, allergies: [], dislikedIngredientIds: [], hasCustomAllergies: true, customAllergies: ['kiwi'] }).ok).length;
      expect(custom, `${diet} + custom`).toBeGreaterThanOrEqual(50);
    }
  });

  it('has both vegetarian and non-vegetarian recipes for daily picks', () => {
    expect(RECIPES.some((r) => r.diet === 'vegan' || r.diet === 'vegetarian')).toBe(true);
    expect(RECIPES.some((r) => r.diet !== 'vegan' && r.diet !== 'vegetarian')).toBe(true);
  });
});

import { buildGroceryList } from '@tasty365/core';
describe('grocery list from real recipes', () => {
  const entries = RECIPES.map((r, i) => ({ date: '2026-12-01', mealType: 'lunch' as const, recipeSlug: r.slug, servings: (i % 4) + 1 }));
  const list = buildGroceryList(entries, getRecipe, INGREDIENTS);
  it('combines every ingredient across all recipes without errors', () => {
    const ids = new Set(RECIPES.flatMap((r) => r.ingredientIds).filter((id) => id !== 'water'));
    expect(new Set(list.map((i) => i.key))).toEqual(ids);
    expect(list.find((i) => i.key === 'water')).toBeUndefined();
  });
  it('shows readable amounts', () => {
    for (const i of list) expect(i.amount, i.key).toMatch(/^(about )?[\d¼⅓½⅔¾.]+( |$)/);
    expect(list.find((i) => i.key === 'ginger')!.amount).toMatch(/^about \d+ g$/);
  });
});

import { DEFAULT_PROFILE, personalPicks, planNutrition, planSuggestions, regeneratePlan, suggestReplacement } from '@tasty365/core';
describe('recommendations with real recipes', () => {
  const ctx = {
    profile: { ...DEFAULT_PROFILE, diets: ['vegetarian' as const], cuisines: ['gujarati' as const], goals: ['higher_protein' as const], cookingTime: 'under_30' as const },
    history: [],
    saved: new Set<string>(),
    planned: [],
  };
  it('gives a vegetarian user veg picks with reasons and no non-veg slot', () => {
    const p = personalPicks(RECIPES, ctx, '2026-12-02');
    expect(p.nonVeg).toBeUndefined();
    expect(['vegan', 'vegetarian']).toContain(p.veg!.recipe.diet);
    expect(p.veg!.reasons.length).toBeGreaterThan(0);
    expect(p.breakfast!.recipe.mealTypes).toContain('breakfast');
  });
  it('fills a whole week for a vegetarian without any non-veg dish', () => {
    const out = planSuggestions([], RECIPES, '2026-11-30', '2026-11-30', ctx, 2);
    expect(out).toHaveLength(21);
    for (const e of out) expect(['vegan', 'vegetarian']).toContain(getRecipe(e.recipeSlug)!.diet);
  });
  it('a generated week has no dish twice in a day, few repeats, and respects allergies and dislikes', () => {
    const strict = { ...ctx, profile: { ...ctx.profile, allergies: ['peanuts' as const, 'dairy' as const], dislikedIngredients: ['brinjal'] } };
    const out = planSuggestions([], RECIPES, '2026-11-30', '2026-11-30', strict, 2);
    expect(out).toHaveLength(21);
    for (const e of out) {
      const r = getRecipe(e.recipeSlug)!;
      expect(r.allergens, r.slug).not.toContain('peanuts');
      expect(r.allergens, r.slug).not.toContain('dairy');
      expect(r.ingredients.some((l) => l.ingredient === 'brinjal'), r.slug).toBe(false);
    }
    for (const d of new Set(out.map((e) => e.date))) {
      const day = out.filter((e) => e.date === d).map((e) => e.recipeSlug);
      expect(new Set(day).size).toBe(day.length);
    }
    expect(new Set(out.map((e) => e.recipeSlug)).size).toBeGreaterThanOrEqual(18);
  });
  it('regenerate keeps past days, replaces the rest with a different plan', () => {
    const first = planSuggestions([], RECIPES, '2026-11-30', '2026-11-30', ctx, 2).map((e, i) => ({ ...e, id: i + 1 }));
    const { remove, add } = regeneratePlan(first, RECIPES, '2026-11-30', '2026-12-03', ctx, 2);
    expect(remove.every((e) => e.date >= '2026-12-03')).toBe(true);
    expect(add.every((e) => e.date >= '2026-12-03')).toBe(true);
    expect(add.length).toBeGreaterThanOrEqual(8); // most of the 12 remaining meals change
    // The result is still a full week: kept + unchanged + added fills every slot from Thursday.
    const after = [...first.filter((e) => !remove.includes(e)), ...add].filter((e) => e.date >= '2026-12-03');
    expect(after).toHaveLength(12);
    expect(new Set(after.map((e) => `${e.date}|${e.mealType}`)).size).toBe(12);
  });
  it('suggests a different, safe recipe for one meal', () => {
    const plan = planSuggestions([], RECIPES, '2026-11-30', '2026-11-30', ctx, 2);
    const lunch = plan.find((e) => e.mealType === 'lunch')!;
    const alt = suggestReplacement(lunch, plan, RECIPES, ctx)!;
    expect(alt.slug).not.toBe(lunch.recipeSlug);
    expect(['vegan', 'vegetarian']).toContain(alt.diet);
    expect(alt.mealTypes).toContain('lunch');
    expect(suggestReplacement(lunch, plan, RECIPES, ctx, 1)!.slug).not.toBe(alt.slug);
  });
  it('totals the plan per person per day and per week', () => {
    const plan = [
      { date: '2026-11-30', mealType: 'breakfast' as const, recipeSlug: 'rajma', servings: 4 },
      { date: '2026-11-30', mealType: 'dinner' as const, recipeSlug: 'rajma-chawal-bowl', servings: 2 },
      { date: '2026-12-01', mealType: 'lunch' as const, recipeSlug: 'gone-recipe', servings: 2 },
    ];
    const n = planNutrition(plan, '2026-11-30', getRecipe);
    const a = getRecipe('rajma')!.nutrition.perServing;
    const b = getRecipe('rajma-chawal-bowl')!.nutrition.perServing;
    expect(n.days[0]!.perPerson.kcal).toBe(Math.round(a.kcal + b.kcal)); // servings don't change per-person intake
    expect(n.days[0]!.meals).toBe(2);
    expect(n.days[1]!.partial).toBe(true);
    expect(n.plannedDays).toBe(2);
    expect(n.dailyAverage.kcal).toBe(Math.round((a.kcal + b.kcal) / 2));
    expect(n.days[2]!.perPerson.kcal).toBe(0);
  });
});

describe('salads and claims in titles', () => {
  const salads = RECIPES.filter((r) => r.dishType === 'salad');
  it('has the salad collection, across several cuisines', () => {
    expect(salads.length).toBeGreaterThanOrEqual(21);
    expect(new Set(salads.map((r) => r.cuisine)).size).toBeGreaterThanOrEqual(7);
  });
  it('a recipe called "Protein" really is high in protein', () => {
    for (const r of RECIPES.filter((x) => /protein/i.test(x.title))) expect(r.healthTags, r.slug).toContain('high_protein');
  });
  it('a recipe called "Keto" really is low-carb (≤ 10 g net carbs per serving)', () => {
    for (const r of RECIPES.filter((x) => /keto/i.test(x.title))) {
      const n = r.nutrition.perServing;
      expect(n.carbs - n.fibre, r.slug).toBeLessThanOrEqual(10);
    }
  });
  it('makes no detox, cure or weight-loss claims (AI_RULES §9)', () => {
    for (const r of RECIPES) expect(`${r.title} ${r.description}`, r.slug).not.toMatch(/\b(detox\w*|cleanse|cures?|heal(s|ing)?|weight[- ]loss|fat[- ]burn\w*)\b/i);
  });
  it('flags approximate nutrition where paneer is a main ingredient', () => {
    expect(getRecipe('paneer-salad')!.nutrition.approximations).toContain('Paneer');
    expect(getRecipe('chicken-curry')!.nutrition.approximations).toEqual([]);
  });
  it('treats honey as vegetarian (not vegan)', () => {
    expect(getRecipe('fruit-salad')!.diet).toBe('vegetarian');
  });
  it('never mentions Jain (the Jain option was removed, D34)', () => {
    for (const r of RECIPES) expect(JSON.stringify([r.description, r.tips, r.substitutions, r.steps]), r.slug).not.toMatch(/\bjain/i);
  });
    it('uses curd-based dressings, so classic egg salads are vegetarian here', () => {
    for (const slug of ['caesar-salad', 'coleslaw', 'russian-salad', 'waldorf-salad']) expect(getRecipe(slug)!.diet, slug).toBe('vegetarian');
  });
});

describe('recipe photos', () => {
  it('docs/PHOTO_GAPS.md lists exactly the recipes without a photo', () => {
    const doc = readFileSync(join(__dirname, '../../../docs/PHOTO_GAPS.md'), 'utf8');
    const listed = [...doc.matchAll(/^- `([a-z0-9-]+)`/gm)].map((m) => m[1]).sort();
    const missing = RECIPES.filter((r) => !photoFor(r.slug)).map((r) => r.slug).sort();
    expect(listed).toEqual(missing);
  });
  const dir = join(__dirname, '../../../apps/web/public/recipe-photos');
  it('every photo has a file, a free licence, an author and a source', () => {
    const files = readdirSync(dir).filter((f) => f.endsWith('.jpg')).map((f) => f.replace(/\.jpg$/, ''));
    expect(files.sort()).toEqual([...PHOTO_SLUGS].sort());
    for (const slug of PHOTO_SLUGS) {
      expect(getRecipe(slug), `${slug} is a recipe`).toBeDefined();
      const p = photoFor(slug)!;
      if (p.own) {
        // The brand's own photos (Tasty365 cookbook): no third-party credit needed.
        expect(p.author, slug).toBe('Tasty365');
        expect(photoCredit(p)).toMatch(/^Photo: /);
        continue;
      }
      expect(p.license, slug).toMatch(ALLOWED_PHOTO_LICENSES);
      expect(p.license, `${slug}: no non-commercial or no-derivatives licences`).not.toMatch(/NC|ND/);
      expect(p.author.length, `${slug} author`).toBeGreaterThan(1);
      expect(p.author, `${slug}: no email addresses in credits`).not.toMatch(/@/);
      expect(p.sourceUrl, slug).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(photoCredit(p)).toContain(p.author);
    }
  });
});

describe('non-veg sub-filters (egg, chicken, mutton, fish, prawn)', () => {
  it('every egg, meat, fish and shellfish ingredient says which group it belongs to', () => {
    for (const i of INGREDIENTS.values()) {
      if (['egg', 'meat', 'fish', 'shellfish'].includes(i.animal)) expect(i.protein, i.id).toBeDefined();
      else expect(i.protein, i.id).toBeUndefined();
    }
  });
  it('derives the group from ingredients', () => {
    expect(getRecipe('chicken-tikka')!.proteins).toEqual(['chicken']);
    expect(getRecipe('kerala-fish-curry')!.proteins).toEqual(['fish']);
    expect(getRecipe('prawn-masala')!.proteins).toEqual(['prawn']);
    expect(getRecipe('kerala-beef-biryani')!.proteins).toEqual(['beef']); // its own filter, so people who avoid beef can tell
    expect(getRecipe('egg-bhurji')!.proteins).toEqual(['egg']);
    expect(getRecipe('chana-masala')!.proteins).toEqual([]);
  });
  it('every non-veg recipe is in at least one group, and filters find them', () => {
    for (const r of RECIPES.filter((x) => !isVegDiet(x.diet))) expect(r.proteins.length, r.slug).toBeGreaterThan(0);
    const chicken = discoverRecipes(RECIPES, { veg: 'non_veg', protein: 'chicken' }, null).recipes;
    expect(chicken.length).toBeGreaterThan(0);
    expect(chicken.every((r) => r.proteins.includes('chicken'))).toBe(true);
  });
});

describe('onboarding preferences: derived recipe facts', () => {
  it('mustard is an allergen wherever mustard seeds, oil or paste are used', () => {
    expect(getRecipe('machher-jhol')!.allergens).toContain('mustard');
    expect(getRecipe('vegetable-upma')!.allergens).toContain('mustard');
    expect(getRecipe('chana-masala')!.allergens).not.toContain('mustard');
  });
  it('derives equipment from the steps, treating "…or…" as an alternative', () => {
    expect(getRecipe('tandoori-chicken')!.equipment.essential).toEqual(['oven']);
    expect(getRecipe('hummus-veggie-sticks')!.equipment.essential).toEqual(['mixer_grinder']);
    expect(getRecipe('chicken-tikka')!.equipment.essential).toEqual([]);
    expect(getRecipe('chicken-tikka')!.equipment.uses).toEqual(expect.arrayContaining(['oven', 'air_fryer', 'stove']));
    expect(getRecipe('garlic-prawns')!.equipment.essential).toEqual(['stove']);
  });
  it('custom allergies and dislikes match ingredients by name, Hindi name or alias', () => {
    const bharta = { ...getRecipe('baingan-bharta')!, allergensReviewed: true };
    const user = { diet: 'no_preference' as const, allergies: [], dislikedIngredientIds: [], hasCustomAllergies: true };
    expect(checkSuitability(bharta, { ...user, customAllergies: ['brinjal'] })).toEqual({ ok: false, reason: 'custom_allergen' });
    expect(checkSuitability(bharta, { ...user, customAllergies: ['bitter gourd'] })).toEqual({ ok: true });
    const fishCurry = { ...getRecipe('kerala-fish-curry')!, allergensReviewed: true };
    expect(checkSuitability(fishCurry, { ...user, customAllergies: ['coconut'] })).toEqual({ ok: false, reason: 'custom_allergen' });
  });
  it('counts vegetables and added sugar from ingredients', () => {
    expect(getRecipe('minestrone')!.vegetableCount).toBeGreaterThanOrEqual(5);
    expect(getRecipe('overnight-oats')!.hasAddedSugar).toBe(true);
    expect(getRecipe('chana-masala')!.hasAddedSugar).toBe(false);
  });
});

describe('what can I cook?', () => {
  it('ranks recipes by how many main ingredients you have; pantry staples never count as missing', () => {
    const m = cookWith(RECIPES, ['egg', 'onion', 'tomato', 'green_chili'], null);
    expect(m[0]!.coverage).toBeGreaterThanOrEqual(0.75);
    expect(m.slice(0, 5).map((x) => x.recipe.slug)).toContain('egg-bhurji');
    const bhurji = m.find((x) => x.recipe.slug === 'egg-bhurji')!;
    expect(bhurji.missing.join(' ')).not.toMatch(/Salt|Turmeric|oil/i);
    for (let i = 1; i < m.length; i++) expect(m[i - 1]!.coverage).toBeGreaterThanOrEqual(m[i]!.coverage);
  });
  it('respects diet and allergies, and needs at least one of your ingredients', () => {
    const veg = cookWith(RECIPES, ['chicken_breast', 'onion'], { diet: 'vegetarian', allergies: [], dislikedIngredientIds: [] });
    expect(veg.every((x) => x.recipe.diet === 'vegan' || x.recipe.diet === 'vegetarian')).toBe(true);
    expect(cookWith(RECIPES, [], null)).toEqual([]);
  });
  it('filters by time and meal', () => {
    const all = cookWith(RECIPES, ['onion', 'tomato'], null);
    const quick = cookWith(RECIPES, ['onion', 'tomato'], null, { maxMinutes: 20 });
    const breakfast = cookWith(RECIPES, ['onion', 'tomato'], null, { mealType: 'breakfast' });
    expect(quick.length).toBeGreaterThan(0);
    expect(quick.length).toBeLessThan(all.length);
    expect(quick.every((m) => m.recipe.totalMinutes <= 20)).toBe(true);
    expect(breakfast.length).toBeGreaterThan(0);
    expect(breakfast.every((m) => m.recipe.mealTypes.includes('breakfast'))).toBe(true);
  });
});

describe('my 365 journey', () => {
  const log = [
    { slug: 'rajma', cookedOn: '2026-12-01', rating: 5 },
    { slug: 'vegetable-upma', cookedOn: '2026-12-02', rating: null },
    { slug: 'egg-bhurji', cookedOn: '2026-12-02', rating: null },
    { slug: 'rajma', cookedOn: '2026-12-03', rating: 4 },
    { slug: 'removed-recipe', cookedOn: '2025-12-30', rating: null },
    { slug: 'vegetable-upma', cookedOn: '2026-12-09', rating: null }, // future: ignored
  ];
  const s = journeySummary(log, getRecipe, '2026-12-04');
  it('counts meals, recipes, the year and streaks from the log', () => {
    expect(s).toMatchObject({ year: 2026, yearCount: 4, total: 5, distinctRecipes: 4, currentStreak: 3, longestStreak: 3 });
  });
  it('derives cuisines, plants, meat-free share and balance from the recipes', () => {
    expect(s.cuisines.length).toBeGreaterThan(0);
    expect(s.plants).toContain('onion');
    expect(s.meatFreeShare).toBe(0.75);
    expect(s.avgBalance).toBeGreaterThan(0);
    expect(s.days).toHaveLength(84);
    expect(s.days.at(-1)).toEqual({ date: '2026-12-04', count: 0 });
    expect(s.days.at(-3)).toEqual({ date: '2026-12-02', count: 2 });
  });
  it('tracks milestones with capped progress', () => {
    expect(s.milestones.find((m) => m.id === 'first')).toMatchObject({ done: true, progress: 1 });
    expect(s.milestones.find((m) => m.id === 'week')).toMatchObject({ done: false, progress: 5, target: 7 });
    expect(journeySummary([], getRecipe, '2026-12-04')).toMatchObject({ total: 0, meatFreeShare: null, avgBalance: null, currentStreak: 0 });
  });
});

describe('festival and seasonal calendar', () => {
  it('uses real ingredient ids for seasonal produce', () => {
    for (const s of Object.values(SEASONS)) for (const id of s.produce) expect(INGREDIENTS.has(id), id).toBe(true);
  });
  it('suggests at least 4 recipes for every festival and 10 for every season', () => {
    for (const f of FESTIVALS) expect(festivalRecipes(RECIPES, f).length, f.name).toBeGreaterThanOrEqual(4);
    for (const s of Object.keys(SEASONS) as Season[]) expect(seasonalRecipes(RECIPES, s).length, s).toBeGreaterThanOrEqual(10);
  });
  it('keeps festival rules honest: Navratri has no onion or garlic, Eid suggestions contain meat', () => {
    const navratri = FESTIVALS.find((f) => f.id === 'navratri-2027')!;
    expect(festivalRecipes(RECIPES, navratri).every((r) => noOnionGarlic(r) && isVegDiet(r.diet))).toBe(true);
    expect(festivalRecipes(RECIPES, navratri).some((r) => r.slug === 'rajma')).toBe(false);
    const eid = FESTIVALS.find((f) => f.id === 'eid-fitr-2027')!;
    expect(festivalRecipes(RECIPES, eid).every((r) => r.proteins.includes('chicken') || r.proteins.includes('mutton'))).toBe(true);
  });
  it('reports which seasonal produce each recipe uses', () => {
    const winter = seasonalRecipes(RECIPES, 'winter');
    expect(winter[0]!.produce.length).toBeGreaterThanOrEqual(winter.at(-1)!.produce.length);
    expect(winter.every((m) => m.produce.length > 0)).toBe(true);
  });
});

describe('ingredient pictures', () => {
  it('has a picture for every catalogue ingredient', () => {
    const missing = [...INGREDIENTS.keys()].filter((id) => !(id in INGREDIENT_EMOJI));
    expect(missing).toEqual([]);
  });
});

describe('clear method steps', () => {
  it('every step set names every ingredient it uses (known gaps only shrink)', () => {
    for (const r of RECIPES) {
      const used = new Set(stepIngredients(r.steps, r.ingredients).flat());
      const missing = [...new Set(r.ingredients.filter((l, i) => !l.optional && !used.has(i)).map((l) => l.ingredient))];
      const known = STEP_GAPS[r.slug] ?? [];
      expect(missing.filter((m) => !known.includes(m)), `${r.slug}: steps never mention these ingredients`).toEqual([]);
      expect(known.filter((k) => !missing.includes(k)), `${r.slug}: fixed — remove from STEP_GAPS`).toEqual([]);
    }
  });

  it('keeps each step short enough to follow', () => {
    for (const r of RECIPES) for (const s of r.steps) expect(s.text.split(/\s+/).length, `${r.slug}: ${s.text}`).toBeLessThanOrEqual(60);
  });
});

describe('home browse shortcuts', () => {
  it('illustrates every category with a photographed recipe that matches its filter', () => {
    for (const c of BROWSE_CATEGORIES) {
      const r = getRecipe(c.slug);
      expect(r, c.label).toBeDefined();
      expect(photoFor(c.slug), `${c.label} photo`).toBeDefined();
      const f = c.filter;
      const filters = { mealType: f.meal, dishType: f.type, veg: f.diet, protein: f.meat, collection: f.col };
      expect(discoverRecipes(RECIPES, filters, null).recipes.some((x) => x.slug === c.slug), c.label).toBe(true);
    }
  });

  it('fills every home row, photographed recipes first', () => {
    for (const row of HOME_ROWS) {
      const picked = pickRecipes(RECIPES, row.match);
      expect(picked.length, row.id).toBeGreaterThanOrEqual(6);
      expect(picked.every(row.match)).toBe(true);
      const firstUnphotographed = picked.findIndex((r) => !photoFor(r.slug));
      if (firstUnphotographed >= 0) expect(picked.slice(firstUnphotographed).every((r) => !photoFor(r.slug))).toBe(true);
    }
  });

  it('orders home rows by the time of day, using every row once', () => {
    for (const hour of [0, 6, 13, 17, 21]) expect(homeRowsFor(hour).map((r) => r.id).sort()).toEqual(HOME_ROWS.map((r) => r.id).sort());
    expect(homeRowsFor(7).slice(0, 4).map((r) => r.title)).toEqual(['Good morning: breakfast', 'Morning smoothies', 'For lunch', 'Quick weeknight dinners']);
    expect(homeRowsFor(13)[0]!.id).toBe('row-lunch');
    expect(homeRowsFor(17)[0]!.id).toBe('row-snacks');
    expect(homeRowsFor(21)[0]!.id).toBe('row-quick');
    expect(homeRowsFor(21).find((r) => r.id === 'row-smoothies')!.title).toBe('Smoothies');
  });

  it('builds Discover query strings', () => {
    expect(browseQuery({ meal: 'dinner', time: 30 })).toBe('meal=dinner&time=30');
    expect(browseQuery({ diet: 'non_veg', meat: 'chicken' })).toBe('diet=non_veg&meat=chicken');
    expect(browseQuery({ col: 'hearty' })).toBe('col=hearty');
  });
});

import { similarRecipes } from '@tasty365/core';
describe('similar recipes', () => {
  it('suggests similar recipes without crossing the veg / non-veg line', () => {
    for (const r of RECIPES) {
      const sims = similarRecipes(r, RECIPES);
      expect(sims.length, r.slug).toBeLessThanOrEqual(4);
      for (const s of sims) {
        expect(s.slug).not.toBe(r.slug);
        expect(isVegDiet(s.diet), `${r.slug} → ${s.slug}`).toBe(isVegDiet(r.diet));
      }
    }
    expect(similarRecipes(getRecipe('rajma')!, RECIPES).map((r) => r.slug)).toContain('rajma-chawal-bowl');
  });
});
