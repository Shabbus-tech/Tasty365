import type { SupabaseClient } from '@supabase/supabase-js';

/** Everything the app stores about the signed-in user that they can read, per table. */
const TABLES = [
  'profiles',
  'household_members',
  'saved_recipes',
  'recipe_collections',
  'recipe_collection_items',
  'cooked_log',
  'meal_plan_entries',
  'grocery_items',
  'food_diary_entries',
  'subscriptions',
  'premium_waitlist',
] as const;

export interface MyDataExport {
  exportedAt: string;
  account: { id: string; email: string | null; createdAt: string | null };
  tables: Record<string, unknown[]>;
  notes: string[];
}

/**
 * A copy of the user's data (DPDP Act 2023 right to access). Row-level security means each
 * query returns only the user's own rows; nothing here can reach anyone else's data.
 */
export async function exportMyData(client: SupabaseClient, now = new Date()): Promise<{ ok: true; data: MyDataExport } | { ok: false; error: string }> {
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) return { ok: false, error: 'Please sign in to download your data.' };
  const results = await Promise.all(TABLES.map(async (t) => [t, await client.from(t).select('*')] as const));
  const tables: Record<string, unknown[]> = {};
  const notes = [
    'Messages sent through the contact form are kept by our team to reply to you; ask us through the contact page for a copy.',
    'Recently viewed recipes and your menu language are stored only on your device, not on our servers.',
    'Questions you type into Ask are not saved.',
  ];
  for (const [t, r] of results) {
    if (r.error) {
      if (r.error.code === '42P01' || r.error.code === 'PGRST205') continue;
      return { ok: false, error: 'Could not collect all of your data. Please try again.' };
    }
    tables[t] = r.data ?? [];
  }
  return {
    ok: true,
    data: {
      exportedAt: now.toISOString(),
      account: { id: auth.user.id, email: auth.user.email ?? null, createdAt: auth.user.created_at ?? null },
      tables,
      notes,
    },
  };
}
