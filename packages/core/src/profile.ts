import { z } from 'zod';
import type { UserConstraints } from './diet';
import {
  ALLERGENS,
  BUDGET_BANDS,
  COOKING_TIME_PREFERENCES,
  CUISINES,
  GOALS,
  USER_DIETS,
} from './vocabulary';

/**
 * User profile (onboarding preferences). Validation here is shared by web, mobile
 * and server code; the database enforces the same rules (supabase/migrations).
 */

const freeTextList = (max: number) =>
  z
    .array(z.string())
    .transform(normaliseFreeTextList)
    .pipe(z.array(z.string().min(1).max(40)).max(max));

export const profileSchema = z
  .object({
    displayName: z.string().trim().max(60).nullable(),
    diet: z.enum(USER_DIETS),
    cuisines: z.array(z.enum(CUISINES)).transform(unique),
    goals: z.array(z.enum(GOALS)).transform(unique),
    allergies: z.array(z.enum(ALLERGENS)).transform(unique),
    customAllergies: freeTextList(20),
    dislikedIngredients: freeTextList(50),
    cookingTime: z.enum(COOKING_TIME_PREFERENCES),
    budget: z.enum(BUDGET_BANDS),
    householdSize: z.number().int().min(1).max(20),
    /** Explicit consent to store allergy information (DPDP Act 2023). */
    allergyDataConsent: z.boolean(),
  })
  .refine(
    (p) => p.allergyDataConsent || (p.allergies.length === 0 && p.customAllergies.length === 0),
    { message: 'Please agree to us storing your allergy information, or remove your allergies.', path: ['allergyDataConsent'] },
  );

export type ProfileInput = z.input<typeof profileSchema>;
export type Profile = z.output<typeof profileSchema>;

/** Starting values for onboarding. */
export const DEFAULT_PROFILE: Profile = {
  displayName: null,
  diet: 'no_preference',
  cuisines: [],
  goals: [],
  allergies: [],
  customAllergies: [],
  dislikedIngredients: [],
  cookingTime: 'under_30',
  budget: 'medium',
  householdSize: 2,
  allergyDataConsent: false,
};

/** Onboarding steps in order, with the fields each one edits (progressive onboarding). */
export const ONBOARDING_STEPS = [
  { key: 'diet', title: 'How do you eat?', fields: ['diet'] },
  { key: 'allergies', title: 'Any food allergies?', fields: ['allergies', 'customAllergies', 'allergyDataConsent'] },
  { key: 'cuisines', title: 'Which cuisines do you love?', fields: ['cuisines'] },
  { key: 'goals', title: 'What are your goals?', fields: ['goals'] },
  { key: 'household', title: 'Your kitchen', fields: ['householdSize', 'cookingTime', 'budget', 'dislikedIngredients'] },
] as const satisfies readonly { key: string; title: string; fields: readonly (keyof Profile)[] }[];

export type OnboardingStepKey = (typeof ONBOARDING_STEPS)[number]['key'];

/** Validation error for one onboarding step, or null if the step is valid. */
export function validateStep(step: OnboardingStepKey, draft: ProfileInput): string | null {
  const result = profileSchema.safeParse(draft);
  if (result.success) return null;
  const fields = ONBOARDING_STEPS.find((s) => s.key === step)!.fields as readonly string[];
  const issue = result.error.issues.find((i) => fields.includes(String(i.path[0])));
  return issue ? issue.message : null;
}

// ---------------------------------------------------------------------------
// Database mapping (public.profiles row ⇄ Profile)
// ---------------------------------------------------------------------------

export interface ProfileRow {
  id: string;
  display_name: string | null;
  diet: string | null;
  cuisines: string[];
  goals: string[];
  allergies: string[];
  custom_allergies: string[];
  disliked_ingredients: string[];
  cooking_time: string | null;
  budget: string | null;
  household_size: number | null;
  allergy_data_consent_at: string | null;
  onboarding_completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export type ProfileUpdate = Omit<ProfileRow, 'id' | 'created_at' | 'updated_at'>;

/** Whether the user still needs onboarding. */
export const needsOnboarding = (row: Pick<ProfileRow, 'onboarding_completed_at'> | null) =>
  !row?.onboarding_completed_at;

/**
 * Reads a stored row into a Profile. Unknown values (e.g. a vocabulary item removed
 * later) fall back to defaults rather than crashing the app.
 */
export function profileFromRow(row: ProfileRow): Profile {
  const pick = <T extends string>(values: readonly T[], v: string | null, fallback: T): T =>
    v && (values as readonly string[]).includes(v) ? (v as T) : fallback;
  const keep = <T extends string>(values: readonly T[], vs: string[]): T[] =>
    vs.filter((v): v is T => (values as readonly string[]).includes(v));
  return {
    displayName: row.display_name,
    diet: pick(USER_DIETS, row.diet, DEFAULT_PROFILE.diet),
    cuisines: keep(CUISINES, row.cuisines),
    goals: keep(GOALS, row.goals),
    allergies: keep(ALLERGENS, row.allergies),
    customAllergies: row.custom_allergies,
    dislikedIngredients: row.disliked_ingredients,
    cookingTime: pick(COOKING_TIME_PREFERENCES, row.cooking_time, DEFAULT_PROFILE.cookingTime),
    budget: pick(BUDGET_BANDS, row.budget, DEFAULT_PROFILE.budget),
    householdSize: row.household_size ?? DEFAULT_PROFILE.householdSize,
    allergyDataConsent: row.allergy_data_consent_at !== null,
  };
}

/**
 * Builds the database update for a validated profile. Consent keeps its original
 * timestamp when already given; allergy data is cleared if consent is withdrawn.
 */
export function profileToUpdate(
  p: Profile,
  opts: { now: Date; existingConsentAt: string | null; completeOnboarding: boolean; existingCompletedAt?: string | null },
): ProfileUpdate {
  const consentAt = p.allergyDataConsent ? (opts.existingConsentAt ?? opts.now.toISOString()) : null;
  return {
    display_name: p.displayName || null,
    diet: p.diet,
    cuisines: p.cuisines,
    goals: p.goals,
    allergies: consentAt ? p.allergies : [],
    custom_allergies: consentAt ? p.customAllergies : [],
    disliked_ingredients: p.dislikedIngredients,
    cooking_time: p.cookingTime,
    budget: p.budget,
    household_size: p.householdSize,
    allergy_data_consent_at: consentAt,
    onboarding_completed_at: opts.completeOnboarding
      ? (opts.existingCompletedAt ?? opts.now.toISOString())
      : (opts.existingCompletedAt ?? null),
  };
}

/**
 * Constraints for checkSuitability. Custom allergies (free text) cannot be matched
 * reliably yet, so users with any custom allergy are treated as having allergies:
 * unreviewed recipes stay hidden from them (fail closed).
 */
export function toUserConstraints(p: Profile, dislikedIngredientIds: readonly string[] = []): UserConstraints {
  return {
    diet: p.diet,
    allergies: p.allergies,
    dislikedIngredientIds,
    hasCustomAllergies: p.customAllergies.length > 0,
  };
}

// ---------------------------------------------------------------------------

function unique<T>(xs: T[]): T[] {
  return [...new Set(xs)];
}

/** Trim, collapse spaces, lowercase and de-duplicate free-text entries. */
export function normaliseFreeTextList(xs: string[]): string[] {
  return unique(xs.map((x) => x.trim().replace(/\s+/g, ' ').toLowerCase()).filter(Boolean));
}

/** Parse a comma-separated input ("lauki, karela") into a list. */
export const splitList = (text: string) => normaliseFreeTextList(text.split(','));
