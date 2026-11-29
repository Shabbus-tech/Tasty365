"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { readSupabaseConfig } from "@tasty365/api";

const config = readSupabaseConfig(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

let client: SupabaseClient | null = null;

/** Browser Supabase client, or null when the project is not configured yet. */
export function getSupabase(): SupabaseClient | null {
  if (!config) return null;
  client ??= createBrowserClient(config.url, config.anonKey);
  return client;
}
