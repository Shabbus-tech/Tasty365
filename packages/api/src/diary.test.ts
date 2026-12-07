import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { addDiaryEntries, listDiary, removeDiaryEntry, setDiaryServings } from './diary';

const fake = (result: unknown) => {
  const q: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const m of ['select', 'gte', 'lte', 'order', 'eq', 'update', 'delete', 'insert']) q[m] = vi.fn(() => q);
  (q as unknown as { then: unknown }).then = (res: (v: unknown) => unknown) => Promise.resolve(result).then(res);
  return { c: { from: vi.fn(() => q) } as unknown as SupabaseClient, q };
};

describe('diary api', () => {
  it('maps rows (numeric servings arrive as text)', async () => {
    const { c } = fake({ data: [{ id: 1, entry_date: '2026-12-07', meal_type: 'lunch', recipe_slug: 'rajma', custom_label: null, servings: '1.50' }], error: null });
    expect(await listDiary(c, '2026-12-01', '2026-12-07')).toEqual([{ id: 1, date: '2026-12-07', mealType: 'lunch', recipeSlug: 'rajma', customLabel: null, servings: 1.5 }]);
    await expect(listDiary(c, 'x', '2026-12-07')).rejects.toThrow();
  });
  it('validates and inserts recipes and notes in one request', async () => {
    const { c, q } = fake({ error: null });
    expect(await addDiaryEntries(c, [{ date: '2026-12-07', mealType: 'lunch', recipeSlug: 'Bad Slug' }])).toMatchObject({ ok: false });
    expect(await addDiaryEntries(c, [{ date: '2026-12-07', mealType: 'lunch', customLabel: '  ' }])).toMatchObject({ ok: false });
    expect(await addDiaryEntries(c, [{ date: '2026-12-07', mealType: 'lunch', recipeSlug: 'rajma', servings: 20 }])).toMatchObject({ ok: false });
    expect(c.from).not.toHaveBeenCalled();
    expect(await addDiaryEntries(c, [{ date: '2026-12-07', mealType: 'lunch', recipeSlug: 'rajma' }, { date: '2026-12-07', mealType: 'snack', customLabel: ' 2  rotis ' }])).toEqual({ ok: true });
    expect(q.insert).toHaveBeenCalledWith([
      { entry_date: '2026-12-07', meal_type: 'lunch', recipe_slug: 'rajma', servings: 1 },
      { entry_date: '2026-12-07', meal_type: 'snack', custom_label: '2 rotis', servings: 1 },
    ]);
  });
  it('explains the daily cap and future dates', async () => {
    expect(await addDiaryEntries(fake({ error: { code: '42501' } }).c, [{ date: '2026-12-07', mealType: 'lunch', recipeSlug: 'rajma' }])).toEqual({ ok: false, error: 'You can log up to 40 items a day.' });
    expect(await addDiaryEntries(fake({ error: { code: '23514' } }).c, [{ date: '2027-12-07', mealType: 'lunch', recipeSlug: 'rajma' }])).toEqual({ ok: false, error: 'You can only log today or earlier.' });
  });
  it('changes servings and removes', async () => {
    const { c } = fake({ error: null });
    expect(await setDiaryServings(c, 1, 0)).toMatchObject({ ok: false });
    expect(await setDiaryServings(c, 1, 2)).toEqual({ ok: true });
    expect(await removeDiaryEntry(c, 1)).toEqual({ ok: true });
  });
});
