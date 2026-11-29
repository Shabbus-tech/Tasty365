import type { SupabaseClient } from '@supabase/supabase-js';
import { getMyProfile, isNewAccount } from '@tasty365/api';
import { needsOnboarding } from '@tasty365/core';
import { track } from './analytics';

/** Records sign-up vs sign-in and says whether onboarding is needed. */
export async function afterSignIn(client: SupabaseClient, method: 'email' | 'google'): Promise<{ onboarding: boolean }> {
  const { data } = await client.auth.getUser();
  track({ name: isNewAccount(data.user) ? 'sign_up_completed' : 'sign_in_completed', method });
  const profile = await getMyProfile(client).catch(() => null);
  return { onboarding: needsOnboarding(profile) };
}
