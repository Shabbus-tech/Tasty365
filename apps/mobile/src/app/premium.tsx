import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getWaitlistPlan, joinPremiumWaitlist } from '@tasty365/api';
import { PAYWALL_HEADLINES, PLANS, PREMIUM_BENEFITS, brand, planBillingNote, type PaywallReason, type PlanId } from '@tasty365/core';
import { Screen } from '@/components/screen';
import { Button, Card, Notice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { useEntitlement } from '@/lib/entitlement';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing, type } from '@/theme';

const REASONS: PaywallReason[] = ['saves', 'plan_ahead', 'fill_week', 'nutrition_filters', 'browse'];

/**
 * Premium screen and paywall. In-app purchases (RevenueCat) are connected in a later
 * step; until then this offers the waitlist, which also validates demand.
 */
export default function PremiumScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const reason = (REASONS as string[]).includes(from ?? '') ? (from as PaywallReason) : 'browse';
  const { state } = useAccount();
  const { loading, entitlement } = useEntitlement();
  const [plan, setPlan] = useState<PlanId>('annual');
  const [joined, setJoined] = useState<PlanId | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const signedIn = state.status === 'signed_in';

  useEffect(() => {
    if (!signedIn || !supabase) return;
    let live = true;
    getWaitlistPlan(supabase).then((p) => {
      if (!live || !p) return;
      setJoined(p);
      setPlan(p);
    });
    return () => {
      live = false;
    };
  }, [signedIn]);

  async function join() {
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const r = await joinPremiumWaitlist(supabase, plan, `app_${reason}`);
    setBusy(false);
    if (r.ok) setJoined(plan);
    else setError(r.error);
  }

  return (
    <Screen hasHeader>
      <Stack.Screen options={{ title: 'Premium', presentation: 'modal' }} />
      <View style={{ alignItems: 'center', gap: spacing.sm }}>
        <Image source={require('@/assets/images/mark.png')} style={{ width: 72, height: 72 }} />
        <Text style={styles.badge}>👑 {brand.name} Premium</Text>
        <Text style={[type.display, { textAlign: 'center' }]}>{PAYWALL_HEADLINES[reason]}</Text>
      </View>

      {entitlement.freeDuringTesting ? (
        <Notice>Everything is free while {brand.name} is in testing 🎉 All Premium features are unlocked for everyone — no payment needed. The prices below apply only after launch.</Notice>
      ) : null}

      {loading ? null : entitlement.premium && !entitlement.freeDuringTesting ? (
        <Notice>You’re on Premium 🎉 Manage your subscription in your store account settings.</Notice>
      ) : (
        <>
          <View style={{ gap: spacing.sm }} accessibilityRole="radiogroup">
            {PLANS.map((p) => {
              const selected = plan === p.id;
              return (
                <Pressable
                  key={p.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  onPress={() => setPlan(p.id)}
                  style={[styles.plan, selected && styles.planSelected]}>
                  <View style={{ flex: 1 }}>
                    <Text style={type.label}>
                      {p.label}
                      {p.id === 'annual' ? '  · Best value' : ''}
                    </Text>
                    <Text style={type.small}>{planBillingNote(p.id)}</Text>
                  </View>
                  <Text style={styles.price}>₹{p.priceInr}</Text>
                </Pressable>
              );
            })}
          </View>
          {error ? <Notice tone="error">{error}</Notice> : null}
          {!signedIn ? (
            <Button title="Sign in to join the waitlist" onPress={() => router.push('/login')} />
          ) : joined === plan ? (
            <Notice>{`You’re on the waitlist for the ${PLANS.find((p) => p.id === plan)?.label.toLowerCase()} plan. We’ll email you when Premium launches.`}</Notice>
          ) : (
            <Button title={joined ? 'Switch my waitlist plan' : 'Join the Premium waitlist'} onPress={join} busy={busy} />
          )}
          <Text style={[type.small, { textAlign: 'center' }]}>Premium is launching soon. Joining the waitlist is free.</Text>
        </>
      )}

      <Card>
        <Text style={type.title}>What you get</Text>
        {PREMIUM_BENEFITS.map((b) => (
          <View key={b.feature} style={{ gap: 2 }}>
            <Text style={type.body}>✓ {b.title}</Text>
            <Text style={type.small}>Free: {b.free}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: { backgroundColor: colors.accentSoft, color: colors.accentText, fontWeight: '700', paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.pill, overflow: 'hidden' },
  plan: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.lg, backgroundColor: colors.surface },
  planSelected: { borderColor: colors.primary, borderWidth: 2, backgroundColor: colors.secondarySoft },
  price: { fontSize: 22, fontWeight: '800', color: colors.text },
});
