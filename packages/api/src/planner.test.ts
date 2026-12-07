import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { addCustomGroceryItem, addPlanEntries, getGroceryState, listPlan, removeCustomGroceryItem, replacePlanEntry, setGroceryAmount, setGroceryChecked, setPlanServings } from './planner';

const fake = (result: unknown) => {
  const q: Record<string, unknown> = {};
  for (const m of ['select', 'gte', 'lte', 'order', 'eq', 'upsert', 'update', 'delete', 'insert']) q[m] = vi.fn(() => q);
  (q as { then: unknown }).then = (res: (v: unknown) => unknown) => Promise.resolve(result).then(res);
  return { q, c: { from: vi.fn(() => q) } as unknown as SupabaseClient };
};

describe('planner api', () => {
  it('maps plan rows', async () => {
    const { c } = fake({ data: [{ id: 1, plan_date: '2026-12-01', meal_type: 'lunch', recipe_slug: 'rajma', servings: 4 }], error: null });
    expect(await listPlan(c, '2026-11-30', '2026-12-06')).toEqual([{ id: 1, date: '2026-12-01', mealType: 'lunch', recipeSlug: 'rajma', servings: 4 }]);
  });
  it('validates entries before writing', async () => {
    const { c } = fake({ error: null });
    expect((await addPlanEntries(c, [{ date: '2026-12-01', mealType: 'lunch', recipeSlug: 'rajma', servings: 99 }])).ok).toBe(false);
    expect(c.from).not.toHaveBeenCalled();
  });
  it('adds entries, skipping duplicates', async () => {
    const { c, q } = fake({ error: null });
    expect(await addPlanEntries(c, [{ date: '2026-12-01', mealType: 'lunch', recipeSlug: 'rajma', servings: 4 }])).toEqual({ ok: true });
    expect(q.upsert).toHaveBeenCalledWith([{ plan_date: '2026-12-01', meal_type: 'lunch', recipe_slug: 'rajma', servings: 4 }], expect.objectContaining({ ignoreDuplicates: true }));
  });
  it('moves or swaps a meal by adding the new entry then removing the old one', async () => {
    const { c, q } = fake({ error: null });
    const entry = { id: 7, date: '2026-12-01', mealType: 'lunch' as const, recipeSlug: 'rajma', servings: 3 };
    expect(await replacePlanEntry(c, entry, { date: '2026-12-02', mealType: 'dinner' })).toEqual({ ok: true });
    expect(q.upsert).toHaveBeenCalledWith([{ plan_date: '2026-12-02', meal_type: 'dinner', recipe_slug: 'rajma', servings: 3 }], expect.anything());
    expect(q.eq).toHaveBeenCalledWith('id', 7);
    const same = fake({ error: null });
    expect(await replacePlanEntry(same.c, entry, { date: '2026-12-01' })).toEqual({ ok: true });
    expect(same.c.from).not.toHaveBeenCalled();
  });
  it('keeps the old meal when the new slot is refused', async () => {
    const { c, q } = fake({ error: { code: '42501', message: 'rls' } });
    const r = await replacePlanEntry(c, { id: 7, date: '2026-12-01', mealType: 'lunch', recipeSlug: 'rajma', servings: 3 }, { recipeSlug: 'poha-x' });
    expect(r).toMatchObject({ ok: false, limit: 'plan_ahead' });
    expect(q.delete).not.toHaveBeenCalled();
  });
  it('bounds servings', async () => {
    const { c } = fake({ error: null });
    expect((await setPlanServings(c, 1, 0)).ok).toBe(false);
    expect((await setPlanServings(c, 1, 3)).ok).toBe(true);
  });
});

describe('grocery api', () => {
  it('splits ticks and custom items', async () => {
    const { c } = fake({ data: [{ item_key: 'onion', custom_label: null, checked: true }, { item_key: 'custom-a1', custom_label: 'Bread', checked: false }], error: null });
    const s = await getGroceryState(c, '2026-11-30');
    expect([...s.checked]).toEqual(['onion']);
    expect(s.custom).toEqual([{ key: 'custom-a1', label: 'Bread' }]);
  });
  it('ticks by updating the row, inserting it only when a planned ingredient has none (no upsert)', async () => {
    const none = fake({ data: [], error: null });
    await setGroceryChecked(none.c, '2026-11-30', 'onion', true);
    expect(none.q.update).toHaveBeenCalledWith({ checked: true });
    expect(none.q.insert).toHaveBeenCalledWith({ week_start: '2026-11-30', item_key: 'onion', checked: true });
    expect(none.q.upsert).not.toHaveBeenCalled();
    const existing = fake({ data: [{ item_key: 'onion' }], error: null });
    await setGroceryChecked(existing.c, '2026-11-30', 'onion', false);
    expect(existing.q.insert).not.toHaveBeenCalled();
    const custom = fake({ data: [], error: null });
    await setGroceryChecked(custom.c, '2026-11-30', 'custom-a1', true);
    expect(custom.q.insert).not.toHaveBeenCalled(); // typed items are never re-created
    expect((await setGroceryChecked(custom.c, '2026-11-30', 'DROP;', true)).ok).toBe(false);
  });
  it('saves, trims and clears amounts', async () => {
    const { c, q } = fake({ data: [{ item_key: 'onion' }], error: null });
    expect((await setGroceryAmount(c, '2026-11-30', 'onion', '  2   kg ')).ok).toBe(true);
    expect(q.update).toHaveBeenCalledWith({ amount: '2 kg' });
    await setGroceryAmount(c, '2026-11-30', 'onion', '   ');
    expect(q.update).toHaveBeenCalledWith({ amount: null });
    expect((await setGroceryAmount(c, '2026-11-30', 'onion', 'x'.repeat(41))).ok).toBe(false);
    const s = await getGroceryState(fake({ data: [{ item_key: 'onion', custom_label: null, checked: false, amount: '2 kg' }], error: null }).c, '2026-11-30');
    expect(s.amounts.get('onion')).toBe('2 kg');
  });
  it('adds and removes custom items with valid keys', async () => {
    const { c, q } = fake({ error: null });
    const r = await addCustomGroceryItem(c, '2026-11-30', '  Brown   bread ');
    expect(r.ok).toBe(true);
    expect(r.key).toMatch(/^custom-[a-z0-9-]+$/);
    expect(q.insert).toHaveBeenCalledWith(expect.objectContaining({ custom_label: 'Brown bread' }));
    expect((await addCustomGroceryItem(c, '2026-11-30', '   ')).ok).toBe(false);
    expect((await removeCustomGroceryItem(c, '2026-11-30', 'onion')).ok).toBe(false);
  });
});
