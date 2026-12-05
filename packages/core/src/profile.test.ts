import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PROFILE,
  needsOnboarding,
  profileFromRow,
  profileSchema,
  profileToUpdate,
  splitList,
  toUserConstraints,
  validateStep,
  type ProfileRow,
} from './profile';

const valid = { ...DEFAULT_PROFILE, diet: 'vegetarian' as const };

describe('profileSchema', () => {
  it('accepts the defaults', () => {
    expect(profileSchema.safeParse(DEFAULT_PROFILE).success).toBe(true);
  });
  it('rejects unknown diets and cuisines', () => {
    expect(profileSchema.safeParse({ ...valid, diet: 'carnivore' }).success).toBe(false);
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
    expect(p.diet).toBe('jain');
    expect(p.cuisines).toEqual(['gujarati']);
    expect(p.allergyDataConsent).toBe(true);
    expect(p.cookingSkill).toBe('beginner');
    expect(p.avoidCuisines).toEqual(['mexican', 'gujarati']);
    // A cuisine can't be both loved and avoided: loved wins when saving.
    expect(profileToUpdate(p, { now: new Date(), existingConsentAt: null, completeOnboarding: false }).avoid_cuisines).toEqual(['mexican']);
    expect(p.kitchenEquipment).toEqual(['pressure_cooker']);
    expect(p.spiceLevel).toBe('mild');
    expect(p.foodFocus).toBe('gain_weight');
  });

  it('reads rows saved before the cooking-style columns existed', () => {
    const old = { ...row, cooking_skill: null, spice_level: null } as Partial<ProfileRow>;
    delete old.kitchen_equipment;
    delete old.food_focus;
    const p = profileFromRow(old as ProfileRow);
    expect(p).toMatchObject({ cookingSkill: null, kitchenEquipment: [], spiceLevel: null, foodFocus: null });
    expect(profileFromRow({ ...row, food_focus: 'fly' }).foodFocus).toBeNull();
  });

  it('writes the cooking-style preferences', () => {
    const u = profileToUpdate(profileFromRow(row), { now: new Date(), existingConsentAt: null, completeOnboarding: false });
    expect(u).toMatchObject({ cooking_skill: 'beginner', kitchen_equipment: ['pressure_cooker'], spice_level: 'mild', food_focus: 'gain_weight' });
  });

  it('falls back to defaults for empty rows', () => {
    const p = profileFromRow({ ...row, diet: null, cooking_time: null, budget: null, household_size: null });
    expect(p.diet).toBe(DEFAULT_PROFILE.diet);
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
});

describe('toUserConstraints', () => {
  it('flags custom allergies for fail-closed filtering', () => {
    const c = toUserConstraints({ ...valid, customAllergies: ['mustard'], allergyDataConsent: true });
    expect(c.hasCustomAllergies).toBe(true);
    expect(c.diet).toBe('vegetarian');
  });
});

describe('splitList', () => {
  it('splits comma-separated input', () => {
    expect(splitList('Karela, lauki ,, Karela')).toEqual(['karela', 'lauki']);
  });
});
