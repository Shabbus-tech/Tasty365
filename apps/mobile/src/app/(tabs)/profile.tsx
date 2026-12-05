import { Link, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { deleteMyAccount, signOut } from '@tasty365/api';
import {
  ALLERGEN_LABELS,
  BUDGET_LABELS,
  COOKING_SKILL_LABELS,
  COOKING_TIME_LABELS,
  CUISINE_LABELS,
  EQUIPMENT_LABELS,
  FOOD_FOCUS_LABELS,
  GOAL_LABELS,
  SPICE_LABELS,
  CUISINES,
  dietsLabel,
  profileFromRow,
  type ProfileRow,
} from '@tasty365/core';
import { Screen } from '@/components/screen';
import { Button, Card, NotConfigured, Notice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { useEntitlement } from '@/lib/entitlement';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing, type } from '@/theme';

export default function ProfileScreen() {
  const { state } = useAccount();
  return (
    <Screen>
      <Text style={type.display}>Profile</Text>
      {state.status === 'unconfigured' && <NotConfigured />}
      {state.status === 'loading' && <ActivityIndicator color={colors.primary} />}
      {state.status === 'error' && <Notice tone="error">{state.message}</Notice>}
      {state.status === 'signed_out' && (
        <Card>
          <Text style={type.title}>Personalise your recipes</Text>
          <Text style={type.muted}>Sign in to save your diet, allergies and favourite cuisines.</Text>
          <Button title="Sign in or create account" onPress={() => router.push('/login')} />
        </Card>
      )}
      {state.status === 'signed_in' && <SignedIn email={state.session.user.email ?? ''} row={state.profile} />}

      <View style={styles.list}>
        <Link href="/saved" asChild>
          <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <Text style={type.body}>Saved recipes</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </Link>
        <Link href="/journey" asChild>
          <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <Text style={type.body}>My 365 Journey</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </Link>
      </View>
    </Screen>
  );
}

function SignedIn({ email, row }: { email: string; row: ProfileRow | null }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const client = supabase!;
  const onboarded = !!row?.onboarding_completed_at;
  const p = row ? profileFromRow(row) : null;
  const list = (xs: string[]) => (xs.length ? xs.join(', ') : 'None');

  const confirmDelete = () =>
    Alert.alert(
      'Delete your account?',
      'This permanently deletes your account and all your data, including preferences and allergy information. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            const r = await deleteMyAccount(client);
            setBusy(false);
            if (!r.ok) setError(r.error);
          },
        },
      ],
    );

  return (
    <>
      <Card>
        <Text style={type.small}>Signed in as</Text>
        <Text style={type.title}>{email}</Text>
        <Button title="Sign out" variant="secondary" onPress={() => signOut(client)} />
      </Card>

      <PlanCard />

      <Card>
        <Text style={type.title}>Your preferences</Text>
        {p && onboarded ? (
          <View style={{ gap: spacing.sm }}>
            {p.displayName ? <Row label="Name" value={p.displayName} /> : null}
            <Row label="Diet" value={dietsLabel(p.diets)} />
            <Row label="Allergies" value={list([...p.allergies.map((a) => ALLERGEN_LABELS[a]), ...p.customAllergies])} />
            <Row label="Cuisines" value={p.cuisines.length === CUISINES.length ? 'All cuisines' : list(p.cuisines.map((c) => CUISINE_LABELS[c]))} />
            <Row label="Cuisines to skip" value={p.avoidCuisines.length ? list(p.avoidCuisines.map((c) => CUISINE_LABELS[c])) : 'None'} />
            <Row label="Main focus" value={p.foodFocuses.length ? p.foodFocuses.map((f) => FOOD_FOCUS_LABELS[f]).join(', ') : 'Not set'} />
            <Row label="Goals" value={list(p.goals.map((g) => GOAL_LABELS[g]))} />
            <Row label="Household" value={`${p.householdSize} ${p.householdSize === 1 ? 'person' : 'people'}`} />
            <Row label="Cooking time" value={COOKING_TIME_LABELS[p.cookingTime]} />
            <Row label="Budget" value={BUDGET_LABELS[p.budget].label} />
            <Row label="Dislikes" value={list(p.dislikedIngredients)} />
            <Row label="Cooking skill" value={p.cookingSkill ? COOKING_SKILL_LABELS[p.cookingSkill].label : 'Not set'} />
            <Row label="Equipment" value={p.kitchenEquipment.length ? list(p.kitchenEquipment.map((e) => EQUIPMENT_LABELS[e])) : 'Not set'} />
            <Row label="Spice level" value={p.spiceLevel ? SPICE_LABELS[p.spiceLevel] : 'Not set'} />
          </View>
        ) : (
          <Text style={type.muted}>Tell us how you eat so we can filter recipes for you.</Text>
        )}
        <Button title={onboarded ? 'Edit preferences' : 'Set up now'} variant={onboarded ? 'secondary' : 'primary'} onPress={() => router.push('/onboarding')} />
      </Card>

      <Card>
        <Text style={type.title}>Delete account</Text>
        <Text style={type.muted}>Permanently deletes your account and all your data.</Text>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Button title="Delete my account" variant="dangerOutline" onPress={confirmDelete} busy={busy} />
      </Card>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.kv}>
      <Text style={[type.muted, styles.k]}>{label}</Text>
      <Text style={[type.body, styles.v]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: colors.surfaceMuted, borderRadius: radius.xl, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg },
  pressed: { backgroundColor: colors.secondarySoft },
  chevron: { fontSize: 22, color: colors.textSubtle },
  kv: { flexDirection: 'row', gap: spacing.md },
  k: { width: 110 },
  v: { flex: 1 },
});

function PlanCard() {
  const { loading, entitlement } = useEntitlement();
  if (loading) return null;
  return (
    <Card>
      <Text style={type.small}>Your plan</Text>
      <Text style={type.title}>{entitlement.freeDuringTesting ? 'Premium — free during testing 🎉' : entitlement.premium ? 'Premium 👑' : 'Free'}</Text>
      <Button title={entitlement.premium && !entitlement.freeDuringTesting ? 'Manage' : 'See Premium'} variant="secondary" onPress={() => router.push('/premium')} />
    </Card>
  );
}
