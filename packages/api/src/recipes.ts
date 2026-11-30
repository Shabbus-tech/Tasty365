import { friendlyDataError } from './errors';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Result } from './auth';
import { LIMIT_MESSAGES } from './premium';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

async function uid(client: SupabaseClient): Promise<string | null> {
  const { data } = await client.auth.getUser();
  return data.user?.id ?? null;
}

/** Slugs of the signed-in user's saved recipes, newest first. */
export async function listSavedSlugs(client: SupabaseClient): Promise<string[]> {
  const { data, error } = await client.from('saved_recipes').select('recipe_slug').order('created_at', { ascending: false });
  if (error) throw new Error(friendlyDataError(error, 'Could not load saved recipes.'));
  return (data ?? []).map((r: { recipe_slug: string }) => r.recipe_slug);
}

export async function setRecipeSaved(client: SupabaseClient, slug: string, saved: boolean): Promise<Result> {
  if (!SLUG.test(slug)) return { ok: false, error: 'Unknown recipe.' };
  const id = await uid(client);
  if (!id) return { ok: false, error: 'Please sign in to save recipes.' };
  const { error } = saved
    ? await client.from('saved_recipes').upsert({ user_id: id, recipe_slug: slug }, { onConflict: 'user_id,recipe_slug', ignoreDuplicates: true })
    : await client.from('saved_recipes').delete().eq('user_id', id).eq('recipe_slug', slug);
  // The database refuses saves beyond the free limit (row-level security).
  if (error && saved && error.code === '42501') return { ok: false, error: LIMIT_MESSAGES.saves, limit: 'saves' };
  return error ? { ok: false, error: friendlyDataError(error, 'Could not update saved recipes. Please try again.') } : { ok: true };
}

/**
 * Record "I cooked this" for today (once per recipe per day). A repeat on the same
 * day just updates the rating.
 */
export async function logCooked(client: SupabaseClient, slug: string, rating?: number): Promise<Result> {
  if (!SLUG.test(slug)) return { ok: false, error: 'Unknown recipe.' };
  if (rating !== undefined && !(Number.isInteger(rating) && rating >= 1 && rating <= 5)) return { ok: false, error: 'Rating must be 1–5.' };
  if (!(await uid(client))) return { ok: false, error: 'Please sign in to track what you cook.' };
  const { error } = await client.from('cooked_log').insert({ recipe_slug: slug, rating: rating ?? null });
  if (!error) return { ok: true };
  if (error.code === '23505') {
    if (rating === undefined) return { ok: true };
    const today = new Date().toISOString().slice(0, 10);
    const r = await client.from('cooked_log').update({ rating }).eq('recipe_slug', slug).eq('cooked_on', today);
    return r.error ? { ok: false, error: friendlyDataError(error, 'Could not save your rating.') } : { ok: true };
  }
  return { ok: false, error: friendlyDataError(error, 'Could not save. Please try again.') };
}
