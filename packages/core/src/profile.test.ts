import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PROFILE,
  needsOnboarding,
  profileFromRow,
  profileSchema,
  profileToUpdate,
  toggleDiet,
  toggleFoodFocus,
  splitList,
  toUserConstraints,
  validateStep,
  type ProfileRow,
} from './profile';

const valid = { ...DEFAULT_PROFILE, diets: ['vegetarian' as const] };

describe('profileSchema', () => {
  it('accepts the defaults', () => {
    expect(profileSchema.safeParse(DEFAULT_PROFILE).success).toBe(true);
  });
  it('rejects unknown diets and cuisines', () => {
    expect(profileSchema.safeParse({ ...valid, diets: ['carnivore'] }).success).toBe(false);
    expect(profileSchema.safeParse({ ...valid, cuisines: ['klingon'] }).success).toBe(false);
  });
  it('requires consent before storing allergies (DPDP)', () => {
    const r = profileSchema.safeParse({ ...valid, allergies: ['peanuts'] });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.path).toEqual(['allergyDataConsent']);
    expect(profileSchema.safeParse({ ...valid, customAllergies: ['mustard'] }).success).toBe(false);
    expect(profileSchema.safeParse({ ...valid, allergies: ['peanuts'], allergyDataConsent: true }).success).toBe(true);
  });
  it('normalises free-text lists', () => {
    const p = profileSchema.parse({ ...valid, dislikedIngredients: [' Karela ', 'karela', '', 'Lauki  Sabzi'] });
    expect(p.dislikedIngredients).toEqual(['karela', 'lauki sabzi']);
  });
  it('de-duplicates selections', () => {
    expect(profileSchema.parse({ ...valid, cuisines: ['tamil', 'tamil'] }).cuisines).toEqual(['tamil']);
  });
  it('bounds household size', () => {
    expect(profileSchema.safeParse({ ...valid, householdSize: 0 }).success).toBe(false);
    expect(profileSchema.safeParse({ ...valid, householdSize: 21 }).success).toBe(false);
    expect(profileSchema.safeParse({ ...valid, householdSize: 2.5 }).success).toBe(false);
  });
});

describe('validateStep', () => {
  it('reports errors only for the fields of the given step', () => {
    const draft = { ...valid, allergies: ['peanuts' as const] };
    expect(validateStep('diet', draft)).toBeNull();
    expect(validateStep('allergies', draft)).toMatch(/agree/);
  });
});

describe('database mapping', () => {
  const row: ProfileRow = {
    id: 'u1',
    display_name: 'Asha',
    diet: 'jain',
    cuisines: ['gujarati', 'removed_cuisine'],
    avoid_cuisines: ['mexican', 'gujarati'],
    goals: ['higher_protein'],
    allergies: ['peanuts'],
    custom_allergies: ['mustard'],
    disliked_ingredients: ['karela'],
    cooking_time: 'under_15',
    budget: 'low',
    household_size: 4,
    cooking_skill: 'beginner',
    kitchen_equipment: ['pressure_cooker', 'removed_gadget'],
    spice_level: 'mild',
    food_focus: 'gain_weight',
    allergy_data_consent_at: '2026-01-01T00:00:00.000Z',
    onboarding_completed_at: null,
    created_at: '',
    updated_at: '',
  };

  it('reads rows, dropping values no longer in the vocabulary', () => {
    const p = profileFromRow(row);
    expect(p.diets).toEqual(['jain']);
    expect(p.cuisines).toEqual(['gujarati']);
    expect(p.allergyDataConsent).toBe(true);
    expect(p.cookingSkill).toBe('beginner');
    expect(p.avoidCuisines).toEqual(['mexican', 'gujarati']);
    // A cuisine can't be both loved and avoided: loved wins when saving.
    expect(profileToUpdate(p, { now: new Date(), existingConsentAt: null, completeOnboarding: false }).avoid_cuisines).toEqual(['mexican']);
    expect(p.kitchenEquipment).toEqual(['pressure_cooker']);
    expect(p.spiceLevel).toBe('mild');
    expect(p.foodFocuses).toEqual(['gain_weight']);
  });

  it('reads rows saved before the cooking-style columns existed', () => {
    const old = { ...row, cooking_skill: null, spice_level: null } as Partial<ProfileRow>;
    delete old.kitchen_equipment;
    delete old.food_focus;
    const p = profileFromRow(old as ProfileRow);
    expect(p).toMatchObject({ cookingSkill: null, kitchenEquipment: [], spiceLevel: null, foodFocuses: [] });
    expect(profileFromRow({ ...row, food_focus: 'fly' }).foodFocuses).toEqual([]);
    expect(profileFromRow({ ...row, food_focuses: ['healthy', 'tasty', 'fly'] }).foodFocuses).toEqual(['healthy', 'tasty']);
  });

  it('writes the cooking-style preferences', () => {
    const u = profileToUpdate(profileFromRow(row), { now: new Date(), existingConsentAt: null, completeOnboarding: false });
    expect(u).toMatchObject({ cooking_skill: 'beginner', kitchen_equipment: ['pressure_cooker'], spice_level: 'mild', food_focus: 'gain_weight', food_focuses: ['gain_weight'] });
  });

  it('falls back to defaults for empty rows', () => {
    const p = profileFromRow({ ...row, diet: null, cooking_time: null, budget: null, household_size: null });
    expect(p.diets).toEqual(DEFAULT_PROFILE.diets);
    expect(p.householdSize).toBe(DEFAULT_PROFILE.householdSize);
  });

  it('keeps the original consent timestamp', () => {
    const u = profileToUpdate(profileFromRow(row), { now: new Date('2026-06-01'), existingConsentAt: row.allergy_data_consent_at, completeOnboarding: true });
    expect(u.allergy_data_consent_at).toBe('2026-01-01T00:00:00.000Z');
    expect(u.onboarding_completed_at).toBe('2026-06-01T00:00:00.000Z');
  });

  it('clears allergy data when consent is withdrawn', () => {
    const p = { ...profileFromRow(row), allergyDataConsent: false };
    const u = profileToUpdate(p, { now: new Date(), existingConsentAt: row.allergy_data_consent_at, completeOnboarding: false });
    expect(u.allergies).toEqual([]);
    expect(u.custom_allergies).toEqual([]);
    expect(u.allergy_data_consent_at).toBeNull();
  });

  it('keeps an existing onboarding completion date', () => {
    const u = profileToUpdate(profileFromRow(row), { now: new Date('2026-06-01'), existingConsentAt: null, completeOnboarding: true, existingCompletedAt: '2026-02-02T00:00:00.000Z' });
    expect(u.onboarding_completed_at).toBe('2026-02-02T00:00:00.000Z');
  });

  it('needsOnboarding', () => {
    expect(needsOnboarding(null)).toBe(true);
    expect(needsOnboarding(row)).toBe(true);
    expect(needsOnboarding({ onboarding_completed_at: 'x' })).toBe(false);
  });
  it('reads the diets column, falling back to the single diet on older rows', () => {
    expect(profileFromRow({ ...row, diets: ['non_vegetarian', 'vegetarian', 'martian'] }).diets).toEqual(['vegetarian', 'non_vegetarian']);
    expect(profileFromRow({ ...row, diet: 'eggetarian', diets: null }).diets).toEqual(['eggetarian']);
    const u = profileToUpdate({ ...valid, diets: ['vegetarian', 'pescatarian'] }, { now: new Date(), existingConsentAt: null, completeOnboarding: false });
    expect(u).toMatchObject({ diet: 'pescatarian', diets: ['vegetarian', 'pescatarian'] });
  });
});

describe('toUserConstraints', () => {
  it('flags custom allergies for fail-closed filtering', () => {
    const c = toUserConstraints({ ...valid, customAllergies: ['mustard'], allergyDataConsent: true });
    expect(c.hasCustomAllergies).toBe(true);
    expect(c.diet).toBe('vegetarian');
  });

  it('accepts several focuses but not both weight directions', () => {
    expect(profileSchema.parse({ ...valid, foodFocuses: ['healthy', 'tasty', 'healthy'] }).foodFocuses).toEqual(['healthy', 'tasty']);
    expect(profileSchema.safeParse({ ...valid, foodFocuses: ['lose_weight', 'gain_weight'] }).success).toBe(false);
  });

  it('accepts several diets, strictest first, and filters by the widest', () => {
    const p = profileSchema.parse({ ...valid, diets: ['non_vegetarian', 'vegetarian', 'vegetarian'] });
    expect(p.diets).toEqual(['vegetarian', 'non_vegetarian']);
    expect(toUserConstraints(p)).toMatchObject({ diet: 'non_vegetarian', jain: false });
    expect(profileSchema.parse({ ...valid, diets: ['vegan', 'no_preference'] }).diets).toEqual(['no_preference']);
    expect(profileSchema.parse({ ...valid, diets: [] }).diets).toEqual(['no_preference']);
  });

  it('keeps Jain rules when Jain is chosen with vegetarian only', () => {
    expect(toUserConstraints({ ...valid, diets: ['jain', 'vegetarian'] })).toMatchObject({ diet: 'vegetarian', jain: true });
    expect(toUserConstraints({ ...valid, diets: ['jain', 'eggetarian'] })).toMatchObject({ diet: 'eggetarian', jain: false });
  });

});

describe('onboarding toggles', () => {
  it('keeps No preference on its own', () => {
    expect(toggleDiet(['no_preference'], 'non_vegetarian')).toEqual(['non_vegetarian']);
    expect(toggleDiet(['non_vegetarian'], 'vegetarian')).toEqual(['vegetarian', 'non_vegetarian']);
    expect(toggleDiet(['vegetarian', 'non_vegetarian'], 'no_preference')).toEqual(['no_preference']);
    expect(toggleDiet(['vegetarian'], 'vegetarian')).toEqual(['no_preference']);
  });
  it('lets lose and gain weight replace each other', () => {
    expect(toggleFoodFocus(['healthy'], 'tasty')).toEqual(['healthy', 'tasty']);
    expect(toggleFoodFocus(['lose_weight', 'tasty'], 'gain_weight')).toEqual(['gain_weight', 'tasty']);
    expect(toggleFoodFocus(['healthy', 'tasty'], 'tasty')).toEqual(['healthy']);
  });
});

describe('splitList', () => {
  it('splits comma-separated input', () => {
    expect(splitList('Karela, lauki ,, Karela')).toEqual(['karela', 'lauki']);
  });
});
