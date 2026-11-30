import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALLERGENS, BUDGET_BANDS, COOKING_TIME_PREFERENCES, CUISINES, GOALS, MEAL_TYPES, USER_DIETS } from './vocabulary';

// The database CHECK constraints must accept exactly the values the apps can send.
const dir = join(__dirname, '../../../supabase/migrations');
const sql = readdirSync(dir).sort().map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');

const listFor = (column: string) => {
  const m = sql.match(new RegExp(`\\b${column}\\b[^\\n]*\\n?\\s*check \\(${column} (?:in \\(|<@ array\\[)([^\\])]+)`));
  if (!m) throw new Error(`no CHECK list for ${column}`);
  return [...m[1]!.matchAll(/'([^']+)'/g)].map((x) => x[1]).sort();
};

describe('vocabulary matches database constraints', () => {
  it.each([
    ['diet', USER_DIETS],
    ['cuisines', CUISINES],
    ['goals', GOALS],
    ['allergies', ALLERGENS],
    ['cooking_time', COOKING_TIME_PREFERENCES],
    ['budget', BUDGET_BANDS],
    ['meal_type', MEAL_TYPES],
  ] as const)('%s', (column, values) => {
    expect(listFor(column)).toEqual([...values].sort());
  });
});

import { FREE_LIMITS, PLANS } from './premium';
describe('free-plan limits match the database policies', () => {
  it('saved recipes', () => {
    expect(Number(sql.match(/saved_recipe_count\(\(select auth\.uid\(\)\)\) < (\d+)/)?.[1])).toBe(FREE_LIMITS.savedRecipes);
  });
  it('days ahead', () => {
    expect(Number(sql.match(/plan_date <= \(now\(\) at time zone 'Asia\/Kolkata'\)::date \+ (\d+)/)?.[1])).toBe(FREE_LIMITS.planDaysAhead);
  });
  it('plan ids', () => {
    const m = sql.match(/plan text check \(plan in \(([^)]+)\)\)/)!;
    expect([...m[1]!.matchAll(/'([^']+)'/g)].map((x) => x[1])).toEqual(PLANS.map((p) => p.id));
  });
});
