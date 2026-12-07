import { friendlyDataError } from './errors';
import { listFamilyMembers } from './family';
import type { SupabaseClient } from '@supabase/supabase-js';
import { profileSchema, profileToUpdate, type ProfileInput, type ProfileRow } from '@tasty365/core';
import type { Result } from './auth';

/** The profile row alone (no family), e.g. to check consent and columns before saving. */
async function readProfileRow(client: SupabaseClient): Promise<ProfileRow | null> {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) return null;
  const { data, error } = await client.from('profiles').select('*').eq('id', auth.user.id).maybeSingle();
  if (error) throw new Error(friendlyDataError(error, 'Could not load your profile.'));
  return (data as ProfileRow | null) ?? null;
}

/**
 * The profile row with the user's family members attached (`household_members`), so their
 * diets and allergies are applied wherever the profile is (see core/family.ts).
 */
export async function getMyProfile(client: SupabaseClient): Promise<ProfileRow | null> {
  const [row, family] = await Promise.all([readProfileRow(client), listFamilyMembers(client)]);
  return row ? { ...row, household_members: family } : null;
}

/**
 * Validate and save preferences. With completeOnboarding, also marks onboarding done.
 * The database re-checks every rule (CHECK constraints + RLS).
 */
export async function saveMyProfile(
  client: SupabaseClient,
  input: ProfileInput,
  opts: { completeOnboarding: boolean },
): Promise<Result> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]!.message };
  const existing = await readProfileRow(client);
  if (!existing) return { ok: false, error: 'Please sign in again.' };
  const update = profileToUpdate(parsed.data, {
    now: new Date(),
    existingConsentAt: existing.allergy_data_consent_at,
    existingCompletedAt: existing.onboarding_completed_at,
    completeOnboarding: opts.completeOnboarding,
  });
  // Until migration 20261205000000 is applied the row has no food_focus column; skip it
  // rather than failing the whole save (the answer is simply not stored yet).
  if (!('food_focus' in existing)) delete (update as Partial<typeof update>).food_focus;
  // Same for the multi-select columns from migration 20261206000000: the widest diet and first focus
  // are still saved in diet / food_focus.
  if (!('diets' in existing)) delete (update as Partial<typeof update>).diets;
  if (!('food_focuses' in existing)) delete (update as Partial<typeof update>).food_focuses;
  const { error } = await client.from('profiles').update(update).eq('id', existing.id);
  return error ? { ok: false, error: friendlyDataError(error, 'Could not save your preferences. Please try again.') } : { ok: true };
}
