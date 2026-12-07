import { friendlyDataError } from './errors';
import type { SupabaseClient } from '@supabase/supabase-js';
import { planEntrySchema, type PlanEntry, type PlanEntryInput } from '@tasty365/core';
import type { Result } from './auth';
import { LIMIT_MESSAGES } from './premium';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

interface PlanRow {
  id: number;
  plan_date: string;
  meal_type: PlanEntry['mealType'];
  recipe_slug: string;
  servings: number;
}

/** Plan entries between two dates (inclusive). */
export async function listPlan(client: SupabaseClient, from: string, to: string): Promise<PlanEntry[]> {
  if (!DATE.test(from) || !DATE.test(to)) throw new Error('Invalid dates.');
  const { data, error } = await client
    .from('meal_plan_entries')
    .select('id, plan_date, meal_type, recipe_slug, servings')
    .gte('plan_date', from)
    .lte('plan_date', to)
    .order('plan_date')
    .order('created_at');
  if (error) throw new Error(friendlyDataError(error, 'Could not load your meal plan.'));
  return ((data ?? []) as PlanRow[]).map((r) => ({ id: r.id, date: r.plan_date, mealType: r.meal_type, recipeSlug: r.recipe_slug, servings: r.servings }));
}

/** Adds entries; ones already in the same slot are skipped. */
export async function addPlanEntries(client: SupabaseClient, entries: PlanEntryInput[]): Promise<Result> {
  if (entries.length === 0) return { ok: true };
  const rows = [];
  for (const e of entries) {
    const p = planEntrySchema.safeParse(e);
    if (!p.success) return { ok: false, error: 'That meal could not be added.' };
    rows.push({ plan_date: p.data.date, meal_type: p.data.mealType, recipe_slug: p.data.recipeSlug, servings: p.data.servings });
  }
  const { error } = await client
    .from('meal_plan_entries')
    .upsert(rows, { onConflict: 'user_id,plan_date,meal_type,recipe_slug', ignoreDuplicates: true });
  // The database refuses dates beyond the free planning window (row-level security).
  if (error?.code === '42501') return { ok: false, error: LIMIT_MESSAGES.plan_ahead, limit: 'plan_ahead' };
  return error ? { ok: false, error: friendlyDataError(error, 'Could not update your plan. Please try again.') } : { ok: true };
}

export async function setPlanServings(client: SupabaseClient, id: number, servings: number): Promise<Result> {
  if (!Number.isInteger(servings) || servings < 1 || servings > 20) return { ok: false, error: 'Servings must be 1–20.' };
  const { error } = await client.from('meal_plan_entries').update({ servings }).eq('id', id);
  return error ? { ok: false, error: friendlyDataError(error, 'Could not change servings.') } : { ok: true };
}

export async function removePlanEntry(client: SupabaseClient, id: number): Promise<Result> {
  const { error } = await client.from('meal_plan_entries').delete().eq('id', id);
  return error ? { ok: false, error: friendlyDataError(error, 'Could not remove that meal.') } : { ok: true };
}

/** Removes several planned meals in one request (used by "Regenerate"). */
export async function removePlanEntries(client: SupabaseClient, ids: number[]): Promise<Result> {
  if (!ids.length) return { ok: true };
  if (!ids.every((id) => Number.isInteger(id) && id > 0)) return { ok: false, error: 'Unknown meal.' };
  const { error } = await client.from('meal_plan_entries').delete().in('id', ids);
  return error ? { ok: false, error: friendlyDataError(error, 'Could not remove those meals.') } : { ok: true };
}

// ---------------------------------------------------------------------------
// Grocery list state (ticks and custom items) for a week
// ---------------------------------------------------------------------------

export interface GroceryState {
  checked: Set<string>;
  custom: { key: string; label: string }[];
  /** The user's own amounts ("2 kg"), by item key; missing = use the calculated amount. */
  amounts: Map<string, string>;
}

const KEY = /^([a-z0-9_]+|custom-[a-z0-9-]+)$/;

export async function getGroceryState(client: SupabaseClient, weekStart: string): Promise<GroceryState> {
  if (!DATE.test(weekStart)) throw new Error('Invalid week.');
  const { data, error } = await client.from('grocery_items').select('item_key, custom_label, checked, amount').eq('week_start', weekStart).order('created_at');
  if (error) throw new Error(friendlyDataError(error, 'Could not load your grocery list.'));
  const rows = (data ?? []) as { item_key: string; custom_label: string | null; checked: boolean; amount?: string | null }[];
  return {
    checked: new Set(rows.filter((r) => r.checked).map((r) => r.item_key)),
    custom: rows.filter((r) => r.custom_label).map((r) => ({ key: r.item_key, label: r.custom_label! })),
    amounts: new Map(rows.filter((r) => r.amount).map((r) => [r.item_key, r.amount!])),
  };
}

/**
 * Sets fields on the row for one item, creating it for a planned ingredient that has no row yet.
 * Update first, then insert: the app may only update `checked` and `amount` (not an upsert, which
 * would also need update rights on the key columns).
 */
async function writeItem(client: SupabaseClient, weekStart: string, key: string, fields: { checked?: boolean; amount?: string | null }, fallback: string): Promise<Result> {
  const { data, error } = await client.from('grocery_items').update(fields).eq('week_start', weekStart).eq('item_key', key).select('item_key');
  if (error) return { ok: false, error: friendlyDataError(error, fallback) };
  if ((data ?? []).length > 0 || key.startsWith('custom-')) return { ok: true };
  const ins = await client.from('grocery_items').insert({ week_start: weekStart, item_key: key, ...fields });
  // Another tab may have created the row in the meantime: try the update once more.
  if (ins.error?.code === '23505') return writeItem(client, weekStart, key, fields, fallback);
  return ins.error ? { ok: false, error: friendlyDataError(ins.error, fallback) } : { ok: true };
}

export async function setGroceryChecked(client: SupabaseClient, weekStart: string, key: string, checked: boolean): Promise<Result> {
  if (!DATE.test(weekStart) || !KEY.test(key)) return { ok: false, error: 'Unknown item.' };
  return writeItem(client, weekStart, key, { checked }, 'Could not update the list.');
}

/** The user's own amount for an item ("2 kg", "1 loaf"); empty clears it back to the calculated amount. */
export async function setGroceryAmount(client: SupabaseClient, weekStart: string, key: string, amount: string): Promise<Result> {
  if (!DATE.test(weekStart) || !KEY.test(key)) return { ok: false, error: 'Unknown item.' };
  const text = amount.trim().replace(/\s+/g, ' ');
  if (text.length > 40) return { ok: false, error: 'Amounts can be up to 40 characters.' };
  return writeItem(client, weekStart, key, { amount: text || null }, 'Could not save that amount.');
}

/** Adds a typed item ("Bread"). Returns its key. */
export async function addCustomGroceryItem(
  client: SupabaseClient,
  weekStart: string,
  label: string,
  amount?: string,
): Promise<Result & { key?: string }> {
  const text = label.trim().replace(/\s+/g, ' ');
  if (!text || text.length > 80) return { ok: false, error: 'Item names must be 1–80 characters.' };
  if (!DATE.test(weekStart)) return { ok: false, error: 'Invalid week.' };
  const key = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const qty = amount?.trim().replace(/\s+/g, ' ') || null;
  if (qty && qty.length > 40) return { ok: false, error: 'Amounts can be up to 40 characters.' };
  const { error } = await client.from('grocery_items').insert({ week_start: weekStart, item_key: key, custom_label: text, ...(qty && { amount: qty }) });
  return error ? { ok: false, error: friendlyDataError(error, 'Could not add that item.') } : { ok: true, key };
}

/** Adds several typed items in one request (e.g. a recipe's ingredients), skipping ones already on the list. */
export async function addCustomGroceryItems(client: SupabaseClient, weekStart: string, labels: string[]): Promise<Result & { added?: number }> {
  if (!DATE.test(weekStart)) return { ok: false, error: 'Invalid week.' };
  const texts = [...new Set(labels.map((l) => l.trim().replace(/\s+/g, ' ')))].filter((t) => t && t.length <= 80);
  if (!texts.length) return { ok: true, added: 0 };
  const { custom } = await getGroceryState(client, weekStart);
  const have = new Set(custom.map((c) => c.label));
  const stamp = Date.now().toString(36);
  const rows = texts
    .filter((t) => !have.has(t))
    .map((t, i) => ({ week_start: weekStart, item_key: `custom-${stamp}-${i}-${Math.random().toString(36).slice(2, 6)}`, custom_label: t }));
  if (!rows.length) return { ok: true, added: 0 };
  const { error } = await client.from('grocery_items').insert(rows);
  return error ? { ok: false, error: friendlyDataError(error, 'Could not add those items.') } : { ok: true, added: rows.length };
}

export async function removeCustomGroceryItem(client: SupabaseClient, weekStart: string, key: string): Promise<Result> {
  if (!key.startsWith('custom-') || !KEY.test(key)) return { ok: false, error: 'Unknown item.' };
  const { error } = await client.from('grocery_items').delete().eq('week_start', weekStart).eq('item_key', key);
  return error ? { ok: false, error: friendlyDataError(error, 'Could not remove that item.') } : { ok: true };
}

/**
 * Moves a planned meal to another day or meal, or swaps its recipe: adds the new entry,
 * then removes the old one (so the free planning window and duplicate rules still apply).
 */
export async function replacePlanEntry(
  client: SupabaseClient,
  entry: PlanEntry,
  to: Partial<Pick<PlanEntryInput, 'date' | 'mealType' | 'recipeSlug'>>,
): Promise<Result> {
  const next = { date: to.date ?? entry.date, mealType: to.mealType ?? entry.mealType, recipeSlug: to.recipeSlug ?? entry.recipeSlug, servings: entry.servings };
  if (next.date === entry.date && next.mealType === entry.mealType && next.recipeSlug === entry.recipeSlug) return { ok: true };
  const added = await addPlanEntries(client, [next]);
  return added.ok ? removePlanEntry(client, entry.id) : added;
}
