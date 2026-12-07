import { Link, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { deleteMyAccount, exportMyData, signOut } from '@tasty365/api';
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
  subscriptionSummary,
  type ProfileRow,
} from '@tasty365/core';
import { FamilyCard } from '@/components/family-card';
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
        <Link href="/diary" asChild>
          <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <Text style={type.body}>Food diary</Text>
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
      'This permanently deletes your account and all your data, including preferences, family members and allergy information. This cannot be undone.',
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

      {p && onboarded ? (
        <>
          <Group title="Diet & allergies" step="diet">
            <Row label="Diet" value={dietsLabel(p.diets)} />
            <Row label="Allergies" value={list([...p.allergies.map((a) => ALLERGEN_LABELS[a]), ...p.customAllergies])} />
          </Group>
          <Group title="Cuisines" step="cuisines">
            <Row label="Favourites" value={p.cuisines.length === CUISINES.length ? 'All cuisines' : list(p.cuisines.map((c) => CUISINE_LABELS[c]))} />
            <Row label="Skip" value={p.avoidCuisines.length ? list(p.avoidCuisines.map((c) => CUISINE_LABELS[c])) : 'None'} />
          </Group>
          <Group title="Goals" step="goals">
            <Row label="Main focus" value={p.foodFocuses.length ? p.foodFocuses.map((f) => FOOD_FOCUS_LABELS[f]).join(', ') : 'Not set'} />
            <Row label="Goals" value={list(p.goals.map((g) => GOAL_LABELS[g]))} />
          </Group>
          <Group title="Your kitchen" step="household">
            {p.displayName ? <Row label="Name" value={p.displayName} /> : null}
            <Row label="Household" value={`${p.householdSize} ${p.householdSize === 1 ? 'person' : 'people'}`} />
            <Row label="Cooking time" value={COOKING_TIME_LABELS[p.cookingTime]} />
            <Row label="Budget" value={BUDGET_LABELS[p.budget].label} />
            <Row label="Dislikes" value={list(p.dislikedIngredients)} />
            <Row label="Cooking skill" value={p.cookingSkill ? COOKING_SKILL_LABELS[p.cookingSkill].label : 'Not set'} />
            <Row label="Equipment" value={p.kitchenEquipment.length ? list(p.kitchenEquipment.map((e) => EQUIPMENT_LABELS[e])) : 'Not set'} />
            <Row label="Spice level" value={p.spiceLevel ? SPICE_LABELS[p.spiceLevel] : 'Not set'} />
          </Group>
          {row ? <FamilyCard row={row} /> : null}
        </>
      ) : (
        <Card>
          <Text style={type.title}>Your preferences</Text>
          <Text style={type.muted}>Tell us how you eat so we can filter recipes for you.</Text>
          <Button title="Set up now" onPress={() => router.push('/onboarding')} />
        </Card>
      )}

      <Card>
        <Text style={type.title}>Your data</Text>
        <Text style={type.muted}>Get a copy of everything we store about you: profile, family members, saved recipes and collections, meal plans, grocery lists, food diary and cooking history.</Text>
        <Button
          title="Share a copy of my data"
          variant="secondary"
          onPress={async () => {
            const r = await exportMyData(client);
            if (!r.ok) return setError(r.error);
            await Share.share({ title: 'My data', message: JSON.stringify(r.data, null, 2) });
          }}
        />
      </Card>

      <Card>
        <Text style={type.title}>Delete account</Text>
        <Text style={type.muted}>Permanently deletes your account and all your data, including family members.</Text>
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
  edit: { color: colors.primary, fontWeight: '600', fontSize: 15 },
});

function Group({ title, step, children }: { title: string; step: string; children: React.ReactNode }) {
  return (
    <Card>
      <View style={styles.kv}>
        <Text style={[type.title, { flex: 1 }]}>{title}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${title}`} onPress={() => router.push(`/onboarding?step=${step}`)} hitSlop={8}>
          <Text style={styles.edit}>Edit</Text>
        </Pressable>
      </View>
      <View style={{ gap: spacing.sm }}>{children}</View>
    </Card>
  );
}

function PlanCard() {
  const { loading, entitlement } = useEntitlement();
  if (loading) return null;
  const summary = subscriptionSummary(entitlement);
  return (
    <Card>
      <Text style={type.small}>Your plan</Text>
      <Text style={type.title}>{summary.status}</Text>
      {summary.details.map((d) => (
        <Text key={d} style={type.muted}>{d}</Text>
      ))}
      {summary.manage ? <Button title={summary.manage.label} onPress={() => Linking.openURL(summary.manage!.url)} /> : null}
      <Button title={entitlement.premium && !entitlement.freeDuringTesting ? 'What’s included' : 'See Premium'} variant="secondary" onPress={() => router.push('/premium')} />
    </Card>
  );
}
