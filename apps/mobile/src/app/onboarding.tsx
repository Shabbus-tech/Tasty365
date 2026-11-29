import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { saveMyProfile } from '@tasty365/api';
import {
  ALLERGEN_LABELS,
  ALLERGENS,
  BUDGET_BANDS,
  BUDGET_LABELS,
  brand,
  COOKING_TIME_LABELS,
  COOKING_TIME_PREFERENCES,
  CUISINE_LABELS,
  CUISINES,
  DEFAULT_PROFILE,
  GOAL_LABELS,
  GOALS,
  ONBOARDING_STEPS,
  USER_DIET_LABELS,
  USER_DIETS,
  profileFromRow,
  splitList,
  validateStep,
  type Profile,
} from '@tasty365/core';
import { Screen } from '@/components/screen';
import { Button, Choice, Field, Notice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { track } from '@/lib/analytics';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing, type } from '@/theme';

const toggle = <T,>(xs: T[], x: T) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);

export default function OnboardingScreen() {
  const { state, reload } = useAccount();
  const existing = state.status === 'signed_in' ? state.profile : null;
  const editing = !!existing?.onboarding_completed_at;
  const [draft, setDraft] = useState<Profile>(() => (existing ? profileFromRow(existing) : DEFAULT_PROFILE));
  const [customAllergyText, setCustomAllergyText] = useState(draft.customAllergies.join(', '));
  const [dislikedText, setDislikedText] = useState(draft.dislikedIngredients.join(', '));
  const [index, setIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (state.status !== 'signed_in' || !supabase) {
    return (
      <Screen hasHeader>
        <Notice>Please sign in first.</Notice>
      </Screen>
    );
  }
  const client = supabase;

  const step = ONBOARDING_STEPS[index]!;
  const isLast = index === ONBOARDING_STEPS.length - 1;
  const set = (patch: Partial<Profile>) => {
    setError(null);
    setDraft((d) => ({ ...d, ...patch }));
  };
  const hasAllergies = draft.allergies.length > 0 || splitList(customAllergyText).length > 0;

  async function next() {
    const value: Profile = { ...draft, customAllergies: splitList(customAllergyText), dislikedIngredients: splitList(dislikedText) };
    const problem = validateStep(step.key, value);
    if (problem) return setError(problem);
    if (!isLast) return setIndex(index + 1);
    setBusy(true);
    const r = await saveMyProfile(client, value, { completeOnboarding: true });
    if (!r.ok) {
      setBusy(false);
      return setError(r.error);
    }
    if (!editing) track({ name: 'onboarding_completed' });
    await reload();
    setBusy(false);
    router.back();
  }

  return (
    <Screen hasHeader>
      <View style={{ gap: spacing.sm }}>
        <Text style={type.small}>
          Step {index + 1} of {ONBOARDING_STEPS.length}
        </Text>
        <View
          style={styles.track}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 1, max: ONBOARDING_STEPS.length, now: index + 1 }}>
          <View style={[styles.fill, { width: `${((index + 1) / ONBOARDING_STEPS.length) * 100}%` }]} />
        </View>
      </View>
      {!editing && index === 0 && (
        <Notice>{`Welcome to ${brand.name}! 🎉 Let’s set up your kitchen — it takes about a minute, and you can change anything later.`}</Notice>
      )}
      <Text style={type.display}>{step.title}</Text>
      {step.key === 'diet' && (
        <Field
          label="What should we call you? (optional)"
          value={draft.displayName ?? ''}
          onChangeText={(t) => set({ displayName: t || null })}
          maxLength={60}
          autoComplete="given-name"
          placeholder="First name"
        />
      )}

      {step.key === 'diet' && (
        <View style={styles.list} accessibilityRole="radiogroup">
          {USER_DIETS.map((d) => (
            <Choice key={d} selected={draft.diet === d} onPress={() => set({ diet: d })} {...USER_DIET_LABELS[d]} />
          ))}
        </View>
      )}

      {step.key === 'allergies' && (
        <View style={styles.list}>
          <Text style={type.muted}>We’ll never show you recipes containing these. Skip if none.</Text>
          <View style={styles.grid}>
            {ALLERGENS.map((a) => (
              <View key={a} style={styles.cell}>
                <Choice multi selected={draft.allergies.includes(a)} onPress={() => set({ allergies: toggle(draft.allergies, a) })} label={ALLERGEN_LABELS[a]} />
              </View>
            ))}
          </View>
          <Field
            label="Other allergies (comma separated)"
            value={customAllergyText}
            onChangeText={(t) => {
              setError(null);
              setCustomAllergyText(t);
            }}
            placeholder="e.g. mustard, coconut"
            help="We can’t check these automatically yet, so we’ll remind you to check ingredients."
          />
          {hasAllergies && (
            <Pressable
              style={styles.consent}
              accessibilityRole="switch"
              accessibilityState={{ checked: draft.allergyDataConsent }}
              onPress={() => set({ allergyDataConsent: !draft.allergyDataConsent })}>
              <Text style={[type.body, { flex: 1 }]}>
                I agree to {brand.name} storing my allergy information to filter recipes for me. I can remove it any time
                in my profile.
              </Text>
              <Switch
                value={draft.allergyDataConsent}
                onValueChange={(v) => set({ allergyDataConsent: v })}
                trackColor={{ true: colors.primary, false: colors.border }}
              />
            </Pressable>
          )}
        </View>
      )}

      {step.key === 'cuisines' && (
        <View style={styles.list}>
          <Text style={type.muted}>Pick as many as you like — optional.</Text>
          <View style={styles.grid}>
            {CUISINES.map((c) => (
              <View key={c} style={styles.cell}>
                <Choice multi selected={draft.cuisines.includes(c)} onPress={() => set({ cuisines: toggle(draft.cuisines, c) })} label={CUISINE_LABELS[c]} />
              </View>
            ))}
          </View>
        </View>
      )}

      {step.key === 'goals' && (
        <View style={styles.list}>
          <Text style={type.muted}>This shapes your daily picks — optional.</Text>
          {GOALS.map((g) => (
            <Choice key={g} multi selected={draft.goals.includes(g)} onPress={() => set({ goals: toggle(draft.goals, g) })} label={GOAL_LABELS[g]} />
          ))}
        </View>
      )}

      {step.key === 'household' && (
        <View style={styles.list}>
          <Text style={type.label}>How many people do you usually cook for?</Text>
          <View style={styles.stepper}>
            <Button title="−" variant="secondary" onPress={() => set({ householdSize: Math.max(1, draft.householdSize - 1) })} />
            <Text style={[type.display, { minWidth: 40, textAlign: 'center' }]} accessibilityLiveRegion="polite">
              {draft.householdSize}
            </Text>
            <Button title="+" variant="secondary" onPress={() => set({ householdSize: Math.min(20, draft.householdSize + 1) })} />
          </View>
          <Text style={type.label}>Time to cook on a typical day</Text>
          {COOKING_TIME_PREFERENCES.map((t) => (
            <Choice key={t} selected={draft.cookingTime === t} onPress={() => set({ cookingTime: t })} label={COOKING_TIME_LABELS[t]} />
          ))}
          <Text style={type.label}>Budget</Text>
          {BUDGET_BANDS.map((b) => (
            <Choice key={b} selected={draft.budget === b} onPress={() => set({ budget: b })} {...BUDGET_LABELS[b]} />
          ))}
          <Field
            label="Ingredients you don’t like (optional)"
            value={dislikedText}
            onChangeText={setDislikedText}
            placeholder="e.g. karela, baingan"
          />
        </View>
      )}

      {error ? <Notice tone="error">{error}</Notice> : null}

      <View style={styles.footer}>
        <View style={{ flex: 1 }}>
          <Button
            title="Back"
            variant="ghost"
            disabled={index === 0 || busy}
            onPress={() => {
              setError(null);
              setIndex(index - 1);
            }}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Button title={isLast ? (editing ? 'Save' : 'Finish') : 'Continue'} onPress={next} busy={busy} />
        </View>
      </View>
      <Text style={type.small}>{brand.name} offers general cooking guidance, not medical or dietary advice.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: radius.pill },
  list: { gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -spacing.xs },
  cell: { width: '50%', padding: spacing.xs },
  consent: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  footer: { flexDirection: 'row', gap: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.xl },
});
