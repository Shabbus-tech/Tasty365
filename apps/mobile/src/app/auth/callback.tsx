import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { completeEmailLink, getMyProfile } from '@tasty365/api';
import { needsOnboarding } from '@tasty365/core';
import { Screen } from '@/components/screen';
import { Button, Notice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { supabase } from '@/lib/supabase';
import { colors, spacing, type } from '@/theme';

/** Opened by the sign-in link in the email (tasty365://auth/callback?code=…). */
export default function AuthCallbackScreen() {
  const { code, error_description } = useLocalSearchParams<{ code?: string; error_description?: string }>();
  const { reload } = useAccount();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    let live = true;
    (async () => {
      const r = error_description
        ? { ok: false as const, error: 'This sign-in link has expired or was already used. Request a new one.' }
        : await completeEmailLink(client, code);
      if (!live) return;
      if (!r.ok) return setError(r.error);
      await reload();
      const profile = await getMyProfile(client).catch(() => null);
      router.replace(needsOnboarding(profile) ? '/onboarding' : '/');
    })();
    return () => {
      live = false;
    };
  }, [code, error_description, reload]);

  return (
    <Screen hasHeader>
      {error ? (
        <View style={{ gap: spacing.lg }}>
          <Notice tone="error">{error}</Notice>
          <Button title="Back to sign in" onPress={() => router.replace('/login')} />
        </View>
      ) : (
        <View style={{ gap: spacing.md, alignItems: 'center' }}>
          <ActivityIndicator color={colors.primary} />
          <Text style={type.muted}>Signing you in…</Text>
        </View>
      )}
    </Screen>
  );
}
