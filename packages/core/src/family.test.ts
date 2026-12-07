import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkSuitability } from './diet';
import { EMPTY_FAMILY_MEMBER, FAMILY_NAME_MAX, MAX_FAMILY_MEMBERS, familyMemberToRow, familyNames, type FamilyMember } from './family';
import { DEFAULT_PROFILE, profileFromRow, toUserConstraints, type ProfileRow, type ProfileWithFamily } from './profile';
import type { Recipe } from './recipe';
import { personalWarnings } from './warnings';

const recipe = (o: Partial<Recipe> = {}) =>
  ({
    slug: 'peanut-chikki', diet: 'vegetarian', allergens: ['peanuts'], allergensReviewed: true,
    ingredients: [{ ingredient: 'peanuts', name: 'Peanuts' }, { ingredient: 'jaggery', name: 'Jaggery (gur)' }],
    ingredientIds: ['peanuts', 'jaggery'], difficulty: 'easy', equipment: { uses: [], essential: [] }, chilliIngredients: [],
    ...o,
  }) as unknown as Recipe;
const member = (o: Partial<FamilyMember>): FamilyMember => ({
  id: 1, name: 'Aarav', diets: ['no_preference'], allergies: [], customAllergies: [], dislikedIngredients: [], included: true, allergyDataConsent: false, ...o,
});
const withFamily = (...family: FamilyMember[]): ProfileWithFamily => ({ ...DEFAULT_PROFILE, family });

describe('family members are hard filters too', () => {
  it('hides a recipe that contains a member’s allergen, and says whose', () => {
    const user = toUserConstraints(withFamily(member({ allergies: ['peanuts'], allergyDataConsent: true })));
    expect(checkSuitability(recipe(), user)).toEqual({ ok: false, reason: 'allergen', member: 'Aarav' });
  });
  it('applies each member’s diet and custom allergies', () => {
    const veg = toUserConstraints(withFamily(member({ name: 'Dadi', diets: ['vegetarian'] })));
    expect(checkSuitability(recipe({ diet: 'non_vegetarian', allergens: [] }), veg)).toMatchObject({ ok: false, reason: 'diet', member: 'Dadi' });
    expect(checkSuitability(recipe({ allergens: [] }), veg).ok).toBe(true);
    const gur = toUserConstraints(withFamily(member({ customAllergies: ['jaggery'], allergyDataConsent: true })));
    expect(checkSuitability(recipe({ allergens: [] }), gur)).toMatchObject({ ok: false, reason: 'custom_allergen' });
  });
  it('ignores members who are switched off', () => {
    const user = toUserConstraints(withFamily(member({ allergies: ['peanuts'], included: false })));
    expect(user.others).toBeUndefined();
    expect(checkSuitability(recipe(), user).ok).toBe(true);
  });
  it('names the member in recipe warnings and notes', () => {
    const w = personalWarnings(recipe({ allergensReviewed: false }), withFamily(member({ allergies: ['peanuts'], dislikedIngredients: ['jaggery'], allergyDataConsent: true }), member({ id: 2, name: 'Dadi', diets: ['vegan'] })));
    expect(w.warnings).toEqual([
      'Contains Peanuts — Aarav is allergic.',
      'Doesn’t match Dadi’s diet (Vegan).',
      expect.stringMatching(/haven’t been checked by our team/),
    ]);
    expect(w.notes).toContain('Includes jaggery, which Aarav doesn’t enjoy.');
  });
  it('reads stored members (unknown values dropped, Jain read as vegetarian)', () => {
    const row = {
      ...({} as ProfileRow), diet: 'vegetarian', cuisines: [], goals: [], allergies: [], custom_allergies: [], disliked_ingredients: [], allergy_data_consent_at: null,
      household_members: [{ id: 3, name: 'Nani', diets: ['jain'], allergies: ['peanuts', 'chocolate'], custom_allergies: [], disliked_ingredients: ['lauki'], included: true, allergy_data_consent_at: '2026-12-01T00:00:00Z' }],
    } as ProfileRow;
    expect(profileFromRow(row).family).toEqual([member({ id: 3, name: 'Nani', diets: ['vegetarian'], allergies: ['peanuts'], dislikedIngredients: ['lauki'], allergyDataConsent: true })]);
  });
});

describe('familyMemberToRow', () => {
  const now = new Date('2026-12-07T10:00:00Z');
  it('tidies and validates', () => {
    const r = familyMemberToRow({ ...EMPTY_FAMILY_MEMBER, name: '  Dadi  ji ', diets: ['vegetarian', 'vegan'], dislikedIngredients: [' Karela', 'karela '] }, { now });
    expect(r).toEqual({ ok: true, row: { name: 'Dadi ji', diets: ['vegan', 'vegetarian'], allergies: [], custom_allergies: [], disliked_ingredients: ['karela'], included: true, allergy_data_consent_at: null } });
    expect(familyMemberToRow({ ...EMPTY_FAMILY_MEMBER, name: ' ' }, { now })).toMatchObject({ ok: false });
    expect(familyMemberToRow({ ...EMPTY_FAMILY_MEMBER, name: 'x'.repeat(FAMILY_NAME_MAX + 1) }, { now })).toMatchObject({ ok: false });
    expect(familyMemberToRow({ ...EMPTY_FAMILY_MEMBER, name: 'dadi' }, { now, others: ['Dadi'] })).toEqual({ ok: false, error: 'You already have someone called “dadi”.' });
  });
  it('needs consent for allergies and keeps the first consent time', () => {
    expect(familyMemberToRow({ ...EMPTY_FAMILY_MEMBER, name: 'Aarav', allergies: ['peanuts'] }, { now })).toMatchObject({ ok: false, error: expect.stringMatching(/confirm/) });
    const r = familyMemberToRow({ ...EMPTY_FAMILY_MEMBER, name: 'Aarav', allergies: ['peanuts'], allergyDataConsent: true }, { now, existingConsentAt: '2026-12-01T00:00:00Z' });
    expect(r).toMatchObject({ ok: true, row: { allergies: ['peanuts'], allergy_data_consent_at: '2026-12-01T00:00:00Z' } });
    // Consent without any allergy data stores no consent time.
    expect(familyMemberToRow({ ...EMPTY_FAMILY_MEMBER, name: 'Aarav', allergyDataConsent: true }, { now })).toMatchObject({ ok: true, row: { allergy_data_consent_at: null } });
  });
  it('matches the database rules', () => {
    const dir = join(__dirname, '../../../supabase/migrations');
    const sql = readdirSync(dir).filter((f) => f.includes('household_members')).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
    expect(sql).toContain(`char_length(name) between 1 and ${FAMILY_NAME_MAX}`);
    expect(sql).toContain(`household_member_count((select auth.uid())) < ${MAX_FAMILY_MEMBERS}`);
  });
  it('lists included names', () => {
    expect(familyNames([member({ name: 'Dadi' }), member({ name: 'Aarav', included: false }), member({ name: 'Meera' })])).toBe('Dadi and Meera');
  });
});

describe('list notes with family', () => {
  it('mention family and their allergies', async () => {
    const { hasAnyAllergies, hiddenNote } = await import('./warnings');
    const solo = toUserConstraints(DEFAULT_PROFILE);
    const fam = toUserConstraints(withFamily(member({ allergies: ['eggs'], allergyDataConsent: true })));
    expect(hiddenNote(3, solo)).toBe('3 hidden based on your diet and allergies');
    expect(hiddenNote(3, fam)).toBe('3 hidden based on your family’s and your diet and allergies');
    expect(hasAnyAllergies(solo)).toBe(false);
    expect(hasAnyAllergies(fam)).toBe(true);
  });
});
