import { z } from 'zod';
import { normaliseDiets } from './diet';
import { freeTextList } from './profile';
import { ALLERGENS, USER_DIETS, type Allergen, type UserDiet } from './vocabulary';

/**
 * Family profiles: the people the account holder cooks for. Each included member's diet and
 * allergies are hard filters alongside the user's own (see checkSuitability), so suggestions
 * suit everyone at the table. Stored in public.household_members (owner-only).
 */
export interface FamilyMember {
  id: number;
  name: string;
  diets: UserDiet[];
  allergies: Allergen[];
  customAllergies: string[];
  dislikedIngredients: string[];
  /** Switched off (e.g. away this week): kept, but not applied. */
  included: boolean;
  allergyDataConsent: boolean;
}

export interface HouseholdMemberRow {
  id: number;
  name: string;
  diets: string[];
  allergies: string[];
  custom_allergies: string[];
  disliked_ingredients: string[];
  included: boolean;
  allergy_data_consent_at: string | null;
}

/** Family members per account; the database enforces the same cap (household_members migration). */
export const MAX_FAMILY_MEMBERS = 12;
export const FAMILY_NAME_MAX = 40;

export const familyMemberSchema = z
  .object({
    name: z
      .string()
      .transform((s) => s.replace(/\s+/g, ' ').trim())
      .pipe(z.string().min(1, 'Add a name, like “Dadi” or “Aarav”.').max(FAMILY_NAME_MAX, `Keep the name to ${FAMILY_NAME_MAX} characters or fewer.`)),
    diets: z.array(z.enum(USER_DIETS)).transform(normaliseDiets),
    allergies: z.array(z.enum(ALLERGENS)).transform((a) => [...new Set(a)]),
    customAllergies: freeTextList(20),
    dislikedIngredients: freeTextList(50),
    included: z.boolean(),
    /** The account holder confirms they may store this person's allergy information. */
    allergyDataConsent: z.boolean(),
  })
  .refine((m) => m.allergyDataConsent || (m.allergies.length === 0 && m.customAllergies.length === 0), {
    message: 'Please confirm we may store their allergy information, or remove their allergies.',
    path: ['allergyDataConsent'],
  });
export type FamilyMemberInput = z.input<typeof familyMemberSchema>;

export const EMPTY_FAMILY_MEMBER: FamilyMemberInput = {
  name: '',
  diets: ['no_preference'],
  allergies: [],
  customAllergies: [],
  dislikedIngredients: [],
  included: true,
  allergyDataConsent: false,
};

export type FamilyMemberWrite = Omit<HouseholdMemberRow, 'id'>;

/**
 * Validates a member and builds the row to save. Consent keeps its original time; without
 * consent, allergy data is never written.
 */
export function familyMemberToRow(
  input: FamilyMemberInput,
  opts: { now: Date; existingConsentAt?: string | null; others?: readonly string[] },
): { ok: true; row: FamilyMemberWrite } | { ok: false; error: string } {
  const parsed = familyMemberSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]!.message };
  const m = parsed.data;
  if ((opts.others ?? []).some((o) => o.toLowerCase() === m.name.toLowerCase()))
    return { ok: false, error: `You already have someone called “${m.name}”.` };
  const hasAllergyData = m.allergies.length > 0 || m.customAllergies.length > 0;
  return {
    ok: true,
    row: {
      name: m.name,
      diets: m.diets,
      allergies: m.allergyDataConsent ? m.allergies : [],
      custom_allergies: m.allergyDataConsent ? m.customAllergies : [],
      disliked_ingredients: m.dislikedIngredients,
      included: m.included,
      allergy_data_consent_at: m.allergyDataConsent && hasAllergyData ? (opts.existingConsentAt ?? opts.now.toISOString()) : null,
    },
  };
}

/** "Dadi, Aarav and Meera" — the included members, for "Suggestions suit …" notes. */
export function familyNames(members: readonly FamilyMember[]): string {
  const xs = members.filter((m) => m.included).map((m) => m.name);
  return xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;
}
