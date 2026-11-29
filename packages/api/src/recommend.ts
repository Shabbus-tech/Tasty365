import { friendlyDataError } from './errors';
import type { SupabaseClient } from '@supabase/supabase-js';
import { addDays, type CookedRecord, type PlanEntryInput } from '@tasty365/core';
import { listPlan } from './planner';
import { listSavedSlugs } from './recipes';

/** The signed-in user's cooking log since a date (ratings included). */
export async function listCookedHistory(client: SupabaseClient, since: string): Promise<CookedRecord[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(since)) throw new Error('Invalid date.');
  const { data, error } = await client
    .from('cooked_log')
    .select('recipe_slug, cooked_on, rating')
    .gte('cooked_on', since)
    .order('cooked_on', { ascending: false });
  if (error) throw new Error(friendlyDataError(error, 'Could not load your cooking history.'));
  return ((data ?? []) as { recipe_slug: string; cooked_on: string; rating: number | null }[]).map((r) => ({
    slug: r.recipe_slug,
    cookedOn: r.cooked_on,
    rating: r.rating,
  }));
}

/** Everything the recommender needs besides the profile, fetched in parallel. */
export async function loadRecommendationInputs(
  client: SupabaseClient,
  today: string,
): Promise<{ history: CookedRecord[]; saved: Set<string>; planned: PlanEntryInput[] }> {
  const [history, saved, planned] = await Promise.all([
    listCookedHistory(client, addDays(today, -90)),
    listSavedSlugs(client),
    listPlan(client, addDays(today, -3), addDays(today, 10)),
  ]);
  return { history, saved: new Set(saved), planned };
}
