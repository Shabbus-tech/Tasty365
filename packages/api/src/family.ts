import { friendlyDataError } from './errors';
import type { SupabaseClient } from '@supabase/supabase-js';
import { MAX_FAMILY_MEMBERS, familyMemberToRow, type FamilyMemberInput, type HouseholdMemberRow } from '@tasty365/core';

const COLUMNS = 'id, name, diets, allergies, custom_allergies, disliked_ingredients, included, allergy_data_consent_at';

/** True when the table isn't there yet (migration not applied): the app then works without family profiles. */
const missingTable = (e: { code?: string } | null) => e?.code === '42P01' || e?.code === 'PGRST205';

/** The signed-in user's family members, oldest first. Empty if the table isn't set up yet. */
export async function listFamilyMembers(client: SupabaseClient): Promise<HouseholdMemberRow[]> {
  const { data, error } = await client.from('household_members').select(COLUMNS).order('created_at').order('id');
  if (missingTable(error)) return [];
  if (error) throw new Error(friendlyDataError(error, 'Could not load your family members.'));
  return (data ?? []) as HouseholdMemberRow[];
}

export type FamilyResult = { ok: true; member: HouseholdMemberRow } | { ok: false; error: string };

/**
 * Adds a family member, or updates one when `existing` is given. Validated in core first;
 * the database re-checks every rule (CHECK constraints, consent, row-level security).
 */
export async function saveFamilyMember(
  client: SupabaseClient,
  input: FamilyMemberInput,
  opts: { existing?: HouseholdMemberRow; all: readonly HouseholdMemberRow[]; now?: Date },
): Promise<FamilyResult> {
  const others = opts.all.filter((m) => m.id !== opts.existing?.id).map((m) => m.name);
  if (!opts.existing && opts.all.length >= MAX_FAMILY_MEMBERS) return { ok: false, error: `You can add up to ${MAX_FAMILY_MEMBERS} family members.` };
  const built = familyMemberToRow(input, { now: opts.now ?? new Date(), existingConsentAt: opts.existing?.allergy_data_consent_at, others });
  if (!built.ok) return built;
  const q = opts.existing
    ? client.from('household_members').update(built.row).eq('id', opts.existing.id)
    : client.from('household_members').insert(built.row);
  const { data, error } = await q.select(COLUMNS).single();
  if (error?.code === '23505') return { ok: false, error: `You already have someone called “${built.row.name}”.` };
  if (error?.code === '42501' && !opts.existing) return { ok: false, error: `You can add up to ${MAX_FAMILY_MEMBERS} family members.` };
  if (error || !data) return { ok: false, error: friendlyDataError(error ?? undefined, 'Could not save. Please try again.') };
  return { ok: true, member: data as HouseholdMemberRow };
}

/** Switch a member on or off for recipe suggestions, without deleting them. */
export async function setFamilyMemberIncluded(client: SupabaseClient, id: number, included: boolean): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await client.from('household_members').update({ included }).eq('id', id);
  return error ? { ok: false, error: friendlyDataError(error, 'Could not update. Please try again.') } : { ok: true };
}

/** Removes a family member and everything stored about them. */
export async function deleteFamilyMember(client: SupabaseClient, id: number): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await client.from('household_members').delete().eq('id', id);
  return error ? { ok: false, error: friendlyDataError(error, 'Could not remove. Please try again.') } : { ok: true };
}
