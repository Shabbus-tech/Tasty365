"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { getMyProfile, isNewAccount } from "@tasty365/api";
import { needsOnboarding } from "@tasty365/core";
import { track } from "./analytics";
import { nextPath } from "./use-account";

/** Shared end of every sign-in path: record sign-up vs sign-in, then route. */
export async function afterSignIn(supabase: SupabaseClient, method: "email" | "google"): Promise<string> {
  const { data } = await supabase.auth.getUser();
  track({ name: isNewAccount(data.user) ? "sign_up_completed" : "sign_in_completed", method });
  const profile = await getMyProfile(supabase).catch(() => null);
  // New accounts (and anyone who hasn't finished setup) go to onboarding.
  return needsOnboarding(profile) ? "/onboarding" : nextPath("/");
}
