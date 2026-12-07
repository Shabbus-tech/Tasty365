import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DIARY_NOTE_MAX, MAX_DIARY_ENTRIES_PER_DAY, diaryDay, diaryNote, diaryWeek, nextDiaryServings, planToDiary, type DiaryEntry } from './diary';
import type { Recipe } from './recipe';

const recipe = (slug: string, kcal: number, protein: number, incomplete: string[] = []) =>
  ({ slug, nutrition: { perServing: { kcal, protein, carbs: 10, fat: 5, fibre: 2 }, incomplete } }) as unknown as Recipe;
const RECIPES = new Map([['rajma', recipe('rajma', 268, 13.3)], ['poha', recipe('poha', 250, 6, ['fibre'])]]);
const get = (s: string) => RECIPES.get(s);
const e = (id: number, o: Partial<DiaryEntry>): DiaryEntry => ({ id, date: '2026-12-07', mealType: 'lunch', recipeSlug: null, customLabel: null, servings: 1, ...o });

describe('diaryDay', () => {
  it('adds up logged recipes × servings, and leaves notes out of the numbers', () => {
    const d = diaryDay([
      e(1, { recipeSlug: 'rajma', servings: 1.5 }),
      e(2, { mealType: 'breakfast', recipeSlug: 'poha' }),
      e(3, { mealType: 'snack', customLabel: '2 rotis' }),
      e(4, { recipeSlug: 'retired-dish' }),
      e(5, { date: '2026-12-06', recipeSlug: 'rajma' }),
    ], '2026-12-07', get);
    expect(d.totals).toEqual({ kcal: 652, protein: 26, carbs: 25, fat: 12.5, fibre: 5 });
    expect(d.notCounted).toBe(2);
    expect(d.partial).toBe(true);
    expect(d.entries).toBe(4);
    expect(d.meals.map((m) => [m.mealType, m.entries.map((x) => x.id)])).toEqual([['breakfast', [2]], ['lunch', [1, 4]], ['dinner', []], ['snack', [3]]]);
  });
  it('shows the last 7 days, empty ones included', () => {
    const w = diaryWeek([e(1, { recipeSlug: 'rajma' })], '2026-12-07', get);
    expect(w.map((d) => d.date)).toEqual(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07']);
    expect(w.map((d) => d.totals.kcal)).toEqual([0, 0, 0, 0, 0, 0, 268]);
  });
});

describe('diary helpers', () => {
  it('steps servings by half, within range', () => {
    expect(nextDiaryServings(1, 1)).toBe(1.5);
    expect(nextDiaryServings(0.5, -1)).toBe(0.5);
    expect(nextDiaryServings(10, 1)).toBe(10);
    expect(nextDiaryServings(0.25, 1)).toBe(1);
  });
  it('tidies notes', () => {
    expect(diaryNote('  2   rotis ')).toEqual({ ok: true, label: '2 rotis' });
    expect(diaryNote(' ').ok).toBe(false);
    expect(diaryNote('x'.repeat(DIARY_NOTE_MAX + 1)).ok).toBe(false);
  });
  it('adds today’s planned meals once, one serving each', () => {
    const plan = [
      { date: '2026-12-07', mealType: 'lunch' as const, recipeSlug: 'rajma' },
      { date: '2026-12-07', mealType: 'breakfast' as const, recipeSlug: 'poha' },
      { date: '2026-12-08', mealType: 'dinner' as const, recipeSlug: 'rajma' },
    ];
    expect(planToDiary(plan, [e(1, { recipeSlug: 'rajma' })], '2026-12-07')).toEqual([{ date: '2026-12-07', mealType: 'breakfast', recipeSlug: 'poha', servings: 1 }]);
  });
  it('matches the database rules', () => {
    const dir = join(__dirname, '../../../supabase/migrations');
    const sql = readdirSync(dir).filter((f) => f.includes('food_diary')).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
    expect(sql).toContain(`char_length(custom_label) between 1 and ${DIARY_NOTE_MAX}`);
    expect(sql).toContain(`entry_date) < ${MAX_DIARY_ENTRIES_PER_DAY}`);
  });
});
