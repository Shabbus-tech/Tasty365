import { friendlyDataError } from './errors';
import type { SupabaseClient } from '@supabase/supabase-js';
import { DIARY_SERVINGS, MAX_DIARY_ENTRIES_PER_DAY, MEAL_TYPES, diaryNote, type DiaryEntry, type MealType } from '@tasty365/core';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
type Outcome = { ok: true } | { ok: false; error: string };
const missingTable = (e: { code?: string } | null) => e?.code === '42P01' || e?.code === 'PGRST205';

interface Row {
  id: number;
  entry_date: string;
  meal_type: MealType;
  recipe_slug: string | null;
  custom_label: string | null;
  servings: number | string;
}

/** Diary entries between two dates (inclusive), oldest first. */
export async function listDiary(client: SupabaseClient, from: string, to: string): Promise<DiaryEntry[]> {
  if (!DATE.test(from) || !DATE.test(to)) throw new Error('Invalid date.');
  const { data, error } = await client
    .from('food_diary_entries')
    .select('id, entry_date, meal_type, recipe_slug, custom_label, servings')
    .gte('entry_date', from)
    .lte('entry_date', to)
    .order('entry_date')
    .order('created_at');
  if (missingTable(error)) throw new Error('The food diary isn’t switched on yet. Please try again later.');
  if (error) throw new Error(friendlyDataError(error, 'Could not load your food diary.'));
  return ((data ?? []) as Row[]).map((r) => ({
    id: r.id,
    date: r.entry_date,
    mealType: r.meal_type,
    recipeSlug: r.recipe_slug,
    customLabel: r.custom_label,
    // numeric comes back as a string from PostgREST
    servings: Number(r.servings),
  }));
}

export type NewDiaryEntry = { date: string; mealType: MealType; servings?: number } & ({ recipeSlug: string } | { customLabel: string });

/** Logs one or more entries in a single request. */
export async function addDiaryEntries(client: SupabaseClient, entries: readonly NewDiaryEntry[]): Promise<Outcome> {
  const rows = [];
  for (const e of entries) {
    if (!DATE.test(e.date) || !MEAL_TYPES.includes(e.mealType)) return { ok: false, error: 'Invalid entry.' };
    const servings = e.servings ?? 1;
    if (!(servings >= DIARY_SERVINGS.min && servings <= DIARY_SERVINGS.max)) return { ok: false, error: 'Servings must be between 0.5 and 10.' };
    if ('recipeSlug' in e) {
      if (!SLUG.test(e.recipeSlug)) return { ok: false, error: 'Unknown recipe.' };
      rows.push({ entry_date: e.date, meal_type: e.mealType, recipe_slug: e.recipeSlug, servings });
    } else {
      const n = diaryNote(e.customLabel);
      if (!n.ok) return n;
      rows.push({ entry_date: e.date, meal_type: e.mealType, custom_label: n.label, servings });
    }
  }
  if (!rows.length) return { ok: true };
  const { error } = await client.from('food_diary_entries').insert(rows);
  if (error?.code === '42501') return { ok: false, error: `You can log up to ${MAX_DIARY_ENTRIES_PER_DAY} items a day.` };
  if (error?.code === '23514') return { ok: false, error: 'You can only log today or earlier.' };
  return error ? { ok: false, error: friendlyDataError(error, 'Could not save. Please try again.') } : { ok: true };
}

export async function setDiaryServings(client: SupabaseClient, id: number, servings: number): Promise<Outcome> {
  if (!(servings >= DIARY_SERVINGS.min && servings <= DIARY_SERVINGS.max)) return { ok: false, error: 'Servings must be between 0.5 and 10.' };
  const { error } = await client.from('food_diary_entries').update({ servings }).eq('id', id);
  return error ? { ok: false, error: friendlyDataError(error, 'Could not update. Please try again.') } : { ok: true };
}

export async function removeDiaryEntry(client: SupabaseClient, id: number): Promise<Outcome> {
  const { error } = await client.from('food_diary_entries').delete().eq('id', id);
  return error ? { ok: false, error: friendlyDataError(error, 'Could not remove. Please try again.') } : { ok: true };
}
