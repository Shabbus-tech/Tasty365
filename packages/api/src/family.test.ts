import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { EMPTY_FAMILY_MEMBER, type HouseholdMemberRow } from '@tasty365/core';
import { exportMyData } from './export';
import { deleteFamilyMember, listFamilyMembers, saveFamilyMember } from './family';

const fake = (result: unknown, user: unknown = { id: 'u1', email: 'a@example.com', created_at: '2026-01-01' }) => {
  const q: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const m of ['select', 'order', 'eq', 'update', 'delete', 'insert', 'single']) q[m] = vi.fn(() => q);
  (q as unknown as { then: unknown }).then = (res: (v: unknown) => unknown) => Promise.resolve(result).then(res);
  const c = { from: vi.fn(() => q), auth: { getUser: vi.fn().mockResolvedValue({ data: { user } }) } } as unknown as SupabaseClient;
  return { c, q };
};
const row = (o: Partial<HouseholdMemberRow> = {}): HouseholdMemberRow => ({
  id: 1, name: 'Dadi', diets: ['vegetarian'], allergies: [], custom_allergies: [], disliked_ingredients: [], included: true, allergy_data_consent_at: null, ...o,
});

describe('family api', () => {
  it('lists members, and works before the table exists', async () => {
    expect(await listFamilyMembers(fake({ data: [row()], error: null }).c)).toEqual([row()]);
    expect(await listFamilyMembers(fake({ data: null, error: { code: 'PGRST205' } }).c)).toEqual([]);
    await expect(listFamilyMembers(fake({ data: null, error: { code: 'XX000' } }).c)).rejects.toThrow('Could not load your family members.');
  });
  it('validates before writing and inserts the tidy row', async () => {
    const { c, q } = fake({ data: row({ name: 'Aarav' }), error: null });
    expect(await saveFamilyMember(c, { ...EMPTY_FAMILY_MEMBER, name: 'dadi' }, { all: [row()] })).toEqual({ ok: false, error: 'You already have someone called “dadi”.' });
    expect(await saveFamilyMember(c, { ...EMPTY_FAMILY_MEMBER, name: 'Aarav', allergies: ['peanuts'] }, { all: [] })).toMatchObject({ ok: false });
    expect(c.from).not.toHaveBeenCalled();
    const now = new Date('2026-12-07T00:00:00Z');
    const r = await saveFamilyMember(c, { ...EMPTY_FAMILY_MEMBER, name: ' Aarav ', allergies: ['peanuts'], allergyDataConsent: true }, { all: [row()], now });
    expect(r).toMatchObject({ ok: true, member: { name: 'Aarav' } });
    expect(q.insert).toHaveBeenCalledWith(expect.objectContaining({ name: 'Aarav', allergies: ['peanuts'], allergy_data_consent_at: now.toISOString() }));
  });
  it('updates an existing member, keeping consent time, and caps the family', async () => {
    const { c, q } = fake({ data: row(), error: null });
    const existing = row({ allergies: ['eggs'], allergy_data_consent_at: '2026-11-01T00:00:00Z' });
    await saveFamilyMember(c, { ...EMPTY_FAMILY_MEMBER, name: 'Dadi', allergies: ['eggs'], allergyDataConsent: true }, { existing, all: [existing] });
    expect(q.update).toHaveBeenCalledWith(expect.objectContaining({ allergy_data_consent_at: '2026-11-01T00:00:00Z' }));
    expect(q.eq).toHaveBeenCalledWith('id', 1);
    const full = Array.from({ length: 12 }, (_, i) => row({ id: i, name: `M${i}` }));
    expect(await saveFamilyMember(c, { ...EMPTY_FAMILY_MEMBER, name: 'One more' }, { all: full })).toEqual({ ok: false, error: 'You can add up to 12 family members.' });
    expect(await deleteFamilyMember(c, 1)).toEqual({ ok: true });
  });
});

describe('exportMyData', () => {
  it('collects every readable table, skipping ones not set up yet', async () => {
    const { c } = fake({ data: [{ x: 1 }], error: null });
    const r = await exportMyData(c, new Date('2026-12-07T00:00:00Z'));
    expect(r.ok && r.data.account).toEqual({ id: 'u1', email: 'a@example.com', createdAt: '2026-01-01' });
    expect(r.ok && Object.keys(r.data.tables)).toContain('household_members');
    expect(r.ok && r.data.tables.saved_recipes).toEqual([{ x: 1 }]);
    const missing = await exportMyData(fake({ data: null, error: { code: '42P01' } }).c);
    expect(missing.ok && missing.data.tables).toEqual({});
  });
  it('fails clearly rather than giving a partial copy, and needs sign-in', async () => {
    expect(await exportMyData(fake({ data: null, error: { code: 'XX000' } }).c)).toMatchObject({ ok: false });
    expect(await exportMyData(fake({ data: [] }, null).c)).toEqual({ ok: false, error: 'Please sign in to download your data.' });
  });
});
