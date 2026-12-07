import { z } from 'zod';
import { normaliseDiets, primaryDiet, type UserConstraints } from './diet';
import {
  ALLERGENS,
  BUDGET_BANDS,
  COOKING_SKILLS,
  COOKING_TIME_PREFERENCES,
  CUISINES,
  FOOD_FOCUSES,
  GOALS,
  KITCHEN_EQUIPMENT,
  SPICE_LEVELS,
  USER_DIETS,
  type FoodFocus,
  type UserDiet,
} from './vocabulary';
import type { FamilyMember, HouseholdMemberRow } from './family';

/**
 * User profile (onboarding preferences). Validation here is shared by web, mobile
 * and server code; the database enforces the same rules (supabase/migrations).
 */

export const freeTextList = (max: number) =>
  z
    .array(z.string())
    .transform(normaliseFreeTextList)
    .pipe(z.array(z.string().min(1).max(40)).max(max));

export const profileSchema = z
  .object({
    displayName: z.string().trim().max(60).nullable(),
    /** One or more ways of eating (e.g. non-vegetarian and vegetarian). Strictest first. */
    diets: z.array(z.enum(USER_DIETS)).transform(normaliseDiets),
    cuisines: z.array(z.enum(CUISINES)).transform(unique),
    /** Cuisines the user would rather not see in their picks (never hidden from search). */
    avoidCuisines: z.array(z.enum(CUISINES)).transform(unique),
    goals: z.array(z.enum(GOALS)).transform(unique),
    /** Main food focuses from sign-up (empty = not answered). Lose and gain weight can't both be chosen. */
    foodFocuses: z
      .array(z.enum(FOOD_FOCUSES))
      .transform(unique)
      .refine((f) => !(f.includes('lose_weight') && f.includes('gain_weight')), {
        message: 'Choose either lose weight or gain weight, not both.',
      }),
    allergies: z.array(z.enum(ALLERGENS)).transform(unique),
    customAllergies: freeTextList(20),
    dislikedIngredients: freeTextList(50),
    cookingTime: z.enum(COOKING_TIME_PREFERENCES),
    budget: z.enum(BUDGET_BANDS),
    householdSize: z.number().int().min(1).max(20),
    /** Optional cooking-style preferences (null / empty = not answered). */
    cookingSkill: z.enum(COOKING_SKILLS).nullable(),
    kitchenEquipment: z.array(z.enum(KITCHEN_EQUIPMENT)).transform(unique),
    spiceLevel: z.enum(SPICE_LEVELS).nullable(),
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
  diets: ['no_preference'],
  cuisines: [],
  avoidCuisines: [],
  goals: [],
  foodFocuses: [],
  allergies: [],
  customAllergies: [],
  dislikedIngredients: [],
  cookingTime: 'under_30',
  budget: 'medium',
  householdSize: 2,
  cookingSkill: null,
  kitchenEquipment: [],
  spiceLevel: null,
  allergyDataConsent: false,
};

/** Onboarding steps in order, with the fields each one edits (progressive onboarding). */
export const ONBOARDING_STEPS = [
  { key: 'diet', title: 'How do you eat?', fields: ['diets'] },
  { key: 'allergies', title: 'Any food allergies?', fields: ['allergies', 'customAllergies', 'allergyDataConsent'] },
  { key: 'cuisines', title: 'Which cuisines do you love?', fields: ['cuisines', 'avoidCuisines'] },
  { key: 'goals', title: 'What would you like to focus on?', fields: ['foodFocuses', 'goals'] },
  {
    key: 'household',
    title: 'Your kitchen',
    fields: ['householdSize', 'cookingTime', 'budget', 'dislikedIngredients', 'cookingSkill', 'kitchenEquipment', 'spiceLevel'],
  },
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
  /** Most permissive of `diets`, kept for older clients and simple queries. */
  diet: string | null;
  /** Added by migration 20261206000000; absent on older rows. */
  diets?: string[] | null;
  cuisines: string[];
  avoid_cuisines: string[];
  goals: string[];
  /** First of food_focuses, kept for older clients (migration 20261205000000). */
  food_focus?: string | null;
  /** Added by migration 20261206000000; absent on older rows. */
  food_focuses?: string[] | null;
  allergies: string[];
  custom_allergies: string[];
  disliked_ingredients: string[];
  cooking_time: string | null;
  budget: string | null;
  household_size: number | null;
  cooking_skill: string | null;
  kitchen_equipment: string[];
  spice_level: string | null;
  allergy_data_consent_at: string | null;
  onboarding_completed_at: string | null;
  created_at: string;
  updated_at: string;
  /** Family members, attached by the app after loading (table household_members); not a column. */
  household_members?: HouseholdMemberRow[];
}

export type ProfileUpdate = Omit<ProfileRow, 'id' | 'created_at' | 'updated_at' | 'household_members'>;

/** A profile plus the family members it cooks for (see family.ts). */
export type ProfileWithFamily = Profile & { family?: readonly FamilyMember[] };

/** Whether the user still needs onboarding. */
export const needsOnboarding = (row: Pick<ProfileRow, 'onboarding_completed_at'> | null) =>
  !row?.onboarding_completed_at;

/**
 * Reads a stored row into a Profile. Unknown values (e.g. a vocabulary item removed
 * later) fall back to defaults rather than crashing the app.
 */
const fromRemovedDiet = (d: string) => (d === 'jain' ? 'vegetarian' : d);

export function profileFromRow(row: ProfileRow): ProfileWithFamily {
  const pick = <T extends string>(values: readonly T[], v: string | null, fallback: T): T =>
    v && (values as readonly string[]).includes(v) ? (v as T) : fallback;
  const pickOrNull = <T extends string>(values: readonly T[], v: string | null | undefined): T | null =>
    v && (values as readonly string[]).includes(v) ? (v as T) : null;
  const keep = <T extends string>(values: readonly T[], vs: string[]): T[] =>
    vs.filter((v): v is T => (values as readonly string[]).includes(v));
  return {
    displayName: row.display_name,
    // "jain" was removed in Dec 2026 (D34); a row saved before the migration reads as vegetarian.
    diets: row.diets?.length
      ? normaliseDiets(keep(USER_DIETS, row.diets.map(fromRemovedDiet)))
      : [pick(USER_DIETS, row.diet && fromRemovedDiet(row.diet), 'no_preference')],
    cuisines: keep(CUISINES, row.cuisines),
    avoidCuisines: keep(CUISINES, row.avoid_cuisines ?? []),
    goals: keep(GOALS, row.goals),
    foodFocuses: row.food_focuses?.length
      ? keep(FOOD_FOCUSES, row.food_focuses)
      : keep(FOOD_FOCUSES, row.food_focus ? [row.food_focus] : []),
    allergies: keep(ALLERGENS, row.allergies),
    customAllergies: row.custom_allergies,
    dislikedIngredients: row.disliked_ingredients,
    cookingTime: pick(COOKING_TIME_PREFERENCES, row.cooking_time, DEFAULT_PROFILE.cookingTime),
    budget: pick(BUDGET_BANDS, row.budget, DEFAULT_PROFILE.budget),
    householdSize: row.household_size ?? DEFAULT_PROFILE.householdSize,
    cookingSkill: pickOrNull(COOKING_SKILLS, row.cooking_skill),
    // Rows saved before these columns existed (or mocked in tests) may lack them.
    kitchenEquipment: keep(KITCHEN_EQUIPMENT, row.kitchen_equipment ?? []),
    spiceLevel: pickOrNull(SPICE_LEVELS, row.spice_level),
    allergyDataConsent: row.allergy_data_consent_at !== null,
    family: (row.household_members ?? []).map((m) => memberRowToFamily(m, keep)),
  };
}

function memberRowToFamily(m: HouseholdMemberRow, keep: <T extends string>(values: readonly T[], vs: string[]) => T[]): FamilyMember {
  return {
    id: m.id,
    name: m.name,
    diets: normaliseDiets(keep(USER_DIETS, (m.diets ?? []).map(fromRemovedDiet))),
    allergies: keep(ALLERGENS, m.allergies ?? []),
    customAllergies: m.custom_allergies ?? [],
    dislikedIngredients: m.disliked_ingredients ?? [],
    included: m.included !== false,
    allergyDataConsent: m.allergy_data_consent_at != null,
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
    diet: primaryDiet(p.diets),
    diets: p.diets,
    cuisines: p.cuisines,
    avoid_cuisines: p.avoidCuisines.filter((c) => !p.cuisines.includes(c)),
    goals: p.goals,
    food_focus: p.foodFocuses[0] ?? null,
    food_focuses: p.foodFocuses,
    allergies: consentAt ? p.allergies : [],
    custom_allergies: consentAt ? p.customAllergies : [],
    disliked_ingredients: p.dislikedIngredients,
    cooking_time: p.cookingTime,
    budget: p.budget,
    household_size: p.householdSize,
    cooking_skill: p.cookingSkill,
    kitchen_equipment: p.kitchenEquipment,
    spice_level: p.spiceLevel,
    allergy_data_consent_at: consentAt,
    onboarding_completed_at: opts.completeOnboarding
      ? (opts.existingCompletedAt ?? opts.now.toISOString())
      : (opts.existingCompletedAt ?? null),
  };
}

/** Onboarding toggle for the multi-select diet question: "No preference" stands alone. */
export function toggleDiet(diets: readonly UserDiet[], d: UserDiet): UserDiet[] {
  if (d === 'no_preference') return ['no_preference'];
  const rest = diets.filter((x) => x !== 'no_preference');
  const next = rest.includes(d) ? rest.filter((x) => x !== d) : [...rest, d];
  return next.length ? normaliseDiets(next) : ['no_preference'];
}

/** Onboarding toggle for food focuses: lose weight and gain weight replace each other. */
export function toggleFoodFocus(focuses: readonly FoodFocus[], f: FoodFocus): FoodFocus[] {
  if (focuses.includes(f)) return focuses.filter((x) => x !== f);
  const opposite: FoodFocus | null = f === 'lose_weight' ? 'gain_weight' : f === 'gain_weight' ? 'lose_weight' : null;
  return FOOD_FOCUSES.filter((x) => x === f || (focuses.includes(x) && x !== opposite));
}

/**
 * Constraints for checkSuitability. Custom allergies (free text) are matched against
 * ingredient names and aliases; because a match can be missed (an unusual name, a
 * hidden ingredient), users with any custom allergy also get the "not yet checked"
 * warning on unreviewed recipes.
 */
export function toUserConstraints(p: ProfileWithFamily, dislikedIngredientIds: readonly string[] = []): UserConstraints {
  const others = (p.family ?? [])
    .filter((m) => m.included)
    .map((m) => ({
      name: m.name,
      constraints: {
        diet: primaryDiet(m.diets),
        diets: m.diets,
        allergies: m.allergies,
        dislikedIngredientIds: [],
        hasCustomAllergies: m.customAllergies.length > 0,
        customAllergies: m.customAllergies,
      },
    }));
  return {
    diet: primaryDiet(p.diets),
    diets: p.diets,
    allergies: p.allergies,
    dislikedIngredientIds,
    hasCustomAllergies: p.customAllergies.length > 0,
    customAllergies: p.customAllergies,
    ...(others.length ? { others } : {}),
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
