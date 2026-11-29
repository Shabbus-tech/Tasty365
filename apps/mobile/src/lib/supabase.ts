import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';
import { readSupabaseConfig } from '@tasty365/api';

const config = readSupabaseConfig(process.env.EXPO_PUBLIC_SUPABASE_URL, process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);

/** Supabase client for the app, or null until the project is configured. */
export const supabase: SupabaseClient | null = config
  ? createClient(config.url, config.anonKey, {
      // PKCE: the email link carries a one-time code that only works on this device.
      auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, flowType: 'pkce' },
    })
  : null;

// Refresh tokens only while the app is in the foreground (Supabase guidance for React Native).
if (supabase) {
  AppState.addEventListener('change', (s) => {
    if (s === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
