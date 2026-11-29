import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { listCookedHistory, loadRecommendationInputs } from './recommend';

const client = (tables: Record<string, unknown[]>) => {
  const from = vi.fn((t: string) => {
    const q: Record<string, unknown> = {};
    for (const m of ['select', 'gte', 'lte', 'order', 'eq']) q[m] = vi.fn(() => q);
    (q as { then: unknown }).then = (res: (v: unknown) => unknown) => Promise.resolve({ data: tables[t] ?? [], error: null }).then(res);
    return q;
  });
  return { from } as unknown as SupabaseClient & { from: typeof from };
};

describe('recommendation inputs', () => {
  it('maps cooking history', async () => {
    const c = client({ cooked_log: [{ recipe_slug: 'rajma', cooked_on: '2026-12-01', rating: 5 }] });
    expect(await listCookedHistory(c, '2026-09-01')).toEqual([{ slug: 'rajma', cookedOn: '2026-12-01', rating: 5 }]);
    await expect(listCookedHistory(c, 'yesterday')).rejects.toThrow();
  });
  it('loads history, saved recipes and nearby plans together', async () => {
    const c = client({
      cooked_log: [{ recipe_slug: 'rajma', cooked_on: '2026-12-01', rating: null }],
      saved_recipes: [{ recipe_slug: 'jeera-rice' }],
      meal_plan_entries: [{ id: 1, plan_date: '2026-12-03', meal_type: 'lunch', recipe_slug: 'aloo-gobi', servings: 2 }],
    });
    const r = await loadRecommendationInputs(c, '2026-12-02');
    expect(r.history[0]!.slug).toBe('rajma');
    expect([...r.saved]).toEqual(['jeera-rice']);
    expect(r.planned[0]!.recipeSlug).toBe('aloo-gobi');
    expect(c.from).toHaveBeenCalledWith('cooked_log');
  });
});
