import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { getMyProfile } from '@tasty365/api';
import type { ProfileRow } from '@tasty365/core';
import { supabase } from './supabase';

export type AccountState =
  | { status: 'unconfigured' }
  | { status: 'loading' }
  | { status: 'signed_out' }
  | { status: 'error'; message: string }
  | { status: 'signed_in'; session: Session; profile: ProfileRow | null };

const AccountContext = createContext<{ state: AccountState; reload: () => Promise<void> } | null>(null);

/** Shares the session and profile with every screen. */
export function AccountProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AccountState>(supabase ? { status: 'loading' } : { status: 'unconfigured' });

  const load = useCallback(async (session: Session | null) => {
    if (!supabase) return;
    if (!session) return setState({ status: 'signed_out' });
    try {
      setState({ status: 'signed_in', session, profile: await getMyProfile(supabase) });
    } catch {
      setState({ status: 'error', message: 'Could not load your profile. Check your connection and try again.' });
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => load(data.session));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') load(session);
    });
    return () => data.subscription.unsubscribe();
  }, [load]);

  const reload = useCallback(async () => {
    if (supabase) await load((await supabase.auth.getSession()).data.session);
  }, [load]);

  return <AccountContext.Provider value={{ state, reload }}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error('useAccount must be used inside AccountProvider');
  return ctx;
}
