/** Supabase connection settings. Only the public (anon/publishable) key belongs in apps. */
export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

/**
 * Returns the config when both values are present, otherwise null so the UI can show
 * a friendly "sign-in not configured" state instead of crashing.
 */
export function readSupabaseConfig(url: string | undefined, anonKey: string | undefined): SupabaseConfig | null {
  if (!url || !anonKey) return null;
  if (!/^https?:\/\//.test(url)) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}
