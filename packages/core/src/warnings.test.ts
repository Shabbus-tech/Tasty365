import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE, type Profile } from './profile';
import type { Recipe } from './recipe';
import { ALLERGY_DISCLAIMER, personalWarnings } from './warnings';

const recipe = {
  slug: 'upma', diet: 'vegan', jainFriendly: false, allergens: ['gluten'], allergensReviewed: true,
  ingredients: [{ ingredient: 'mustard_seeds', name: 'Mustard seeds (rai)', hindi: 'राई' }, { ingredient: 'karela', name: 'Karela (bitter gourd)' }],
  ingredientIds: ['mustard_seeds', 'karela'],
  difficulty: 'easy', equipment: { uses: ['stove'], essential: ['stove'] }, chilliIngredients: [],
} as unknown as Recipe;
const p = (o: Partial<Profile>): Profile => ({ ...DEFAULT_PROFILE, ...o });

describe('personalWarnings', () => {
  it('is silent when nothing applies', () => {
    expect(personalWarnings(recipe, p({}))).toEqual({ warnings: [], notes: [] });
  });
  it('warns about listed allergens', () => {
    const w = personalWarnings(recipe, p({ allergies: ['gluten'], allergyDataConsent: true }));
    expect(w.warnings).toEqual(['Contains Gluten / Wheat (maida, rava…) — you told us you’re allergic.']);
    expect(w.notes).toEqual([ALLERGY_DISCLAIMER]);
  });
  it('matches custom allergies against ingredient names, or reminds the user to check', () => {
    expect(personalWarnings(recipe, p({ customAllergies: ['mustard'], allergyDataConsent: true })).warnings).toEqual(['Contains mustard, which you listed as an allergy.']);
    expect(personalWarnings(recipe, p({ customAllergies: ['celery'], allergyDataConsent: true })).warnings[0]).toMatch(/couldn’t find it in this recipe, but please read the ingredients/);
  });
  it('warns on unreviewed allergens and diet mismatch', () => {
    expect(personalWarnings({ ...recipe, allergensReviewed: false }, p({ customAllergies: ['celery'], allergyDataConsent: true })).warnings[0]).toMatch(/haven’t been checked by our team/);
    expect(personalWarnings({ ...recipe, diet: 'non_vegetarian' } as Recipe, p({ diets: ['vegetarian'] })).warnings[0]).toMatch(/Vegetarian/);
    expect(personalWarnings(recipe, p({ diets: ['jain'] })).warnings[0]).toMatch(/Jain/);
  });
  it('notes disliked ingredients', () => {
    expect(personalWarnings(recipe, p({ dislikedIngredients: ['karela'] })).notes).toEqual(['Includes karela, which you said you don’t enjoy — skip or swap it if you like.']);
  });
  it('notes missing equipment, beginner tips and spice tips', () => {
    const baked = { ...recipe, difficulty: 'medium', equipment: { uses: ['oven'], essential: ['oven'] }, chilliIngredients: ['Green chilli'] } as Recipe;
    const n = personalWarnings(baked, p({ kitchenEquipment: ['gas_stove'], cookingSkill: 'beginner', spiceLevel: 'mild' })).notes;
    expect(n).toEqual([
      'This recipe needs an oven, which isn’t in your kitchen list. Check the steps for alternatives.',
      expect.stringMatching(/^Beginner tip/),
      'For a milder dish, use about half the green chilli.',
    ]);
    expect(personalWarnings(baked, p({})).notes).toEqual([]);
  });
});
