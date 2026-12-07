import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { saveMyProfile } from '@tasty365/api';
import {
  ALLERGEN_LABELS,
  ALLERGENS,
  ALLERGY_DISCLAIMER,
  BUDGET_BANDS,
  BUDGET_LABELS,
  brand,
  COOKING_SKILL_LABELS,
  COOKING_SKILLS,
  COOKING_TIME_LABELS,
  COOKING_TIME_PREFERENCES,
  CUISINE_LABELS,
  CUISINES,
  DEFAULT_PROFILE,
  EQUIPMENT_LABELS,
  FOOD_FOCUS_HINTS,
  FOOD_FOCUS_LABELS,
  FOOD_FOCUS_NOTE,
  FOOD_FOCUSES,
  GOAL_HINTS,
  GOAL_LABELS,
  GOALS,
  INDIAN_CUISINES,
  INTERNATIONAL_CUISINES,
  KITCHEN_EQUIPMENT,
  ONBOARDING_STEPS,
  SPICE_LABELS,
  SPICE_LEVELS,
  USER_DIET_LABELS,
  USER_DIETS,
  toggleDiet,
  toggleFoodFocus,
  profileFromRow,
  validateStep,
  type Cuisine,
  type Profile,
} from '@tasty365/core';
import { Screen } from '@/components/screen';
import { TagInput } from '@/components/tag-input';
import { Button, Choice, Field, Notice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { track } from '@/lib/analytics';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing, type, fonts } from '@/theme';

const toggle = <T,>(xs: T[], x: T) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);
const FEATURED_INTERNATIONAL = 6;
const DISLIKE_SUGGESTIONS = ['Brinjal', 'Bitter gourd', 'Mushrooms', 'Coriander', 'Capsicum', 'Coconut'];

export default function OnboardingScreen() {
  const { state, reload } = useAccount();
  const existing = state.status === 'signed_in' ? state.profile : null;
  const editing = !!existing?.onboarding_completed_at;
  const [draft, setDraft] = useState<Profile>(() => (existing ? profileFromRow(existing) : DEFAULT_PROFILE));
  // Editing from Profile can open a specific step (/onboarding?step=allergies).
  const { step: startStep } = useLocalSearchParams<{ step?: string }>();
  const [index, setIndex] = useState(() => (editing ? Math.max(0, ONBOARDING_STEPS.findIndex((s) => s.key === startStep)) : 0));
  const [cuisineQuery, setCuisineQuery] = useState('');
  const [moreCuisines, setMoreCuisines] = useState(false);
  const [showAvoid, setShowAvoid] = useState(false);
  const progressSave = useRef<Promise<unknown>>(Promise.resolve());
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
  const hasAllergies = draft.allergies.length > 0 || draft.customAllergies.length > 0;
  const q = cuisineQuery.trim().toLowerCase();
  const matches = (c: Cuisine) => !q || CUISINE_LABELS[c].toLowerCase().includes(q);
  const indian = INDIAN_CUISINES.filter(matches);
  const international = INTERNATIONAL_CUISINES.filter(
    (c, i) => matches(c) && (q || moreCuisines || i < FEATURED_INTERNATIONAL || draft.cuisines.includes(c)),
  );
  const hiddenInternational = INTERNATIONAL_CUISINES.length - international.length;
  const allCuisines = CUISINES.every((c) => draft.cuisines.includes(c));
  const cuisineCell = (c: Cuisine) => (
    <View key={c} style={styles.cell}>
      <Choice
        multi
        selected={draft.cuisines.includes(c)}
        onPress={() => set({ cuisines: toggle(draft.cuisines, c), avoidCuisines: draft.avoidCuisines.filter((x) => x !== c) })}
        label={CUISINE_LABELS[c]}
      />
    </View>
  );

  /** Finish with what's answered so far; allergies are kept only with consent. */
  async function skip() {
    setBusy(true);
    const value = draft.allergyDataConsent ? draft : { ...draft, allergies: [], customAllergies: [] };
    await progressSave.current;
    const r = await saveMyProfile(client, value, { completeOnboarding: true });
    if (!r.ok) {
      setBusy(false);
      return setError(r.error);
    }
    track({ name: 'onboarding_completed' });
    await reload();
    setBusy(false);
    router.back();
  }

  async function next() {
    const problem = validateStep(step.key, draft);
    if (problem) return setError(problem);
    if (!isLast) {
      // Save progress as we go (first-time onboarding) so closing the app keeps the answers.
      if (!editing) progressSave.current = progressSave.current.then(() => saveMyProfile(client, draft, { completeOnboarding: false }));
      return setIndex(index + 1);
    }
    setBusy(true);
    await progressSave.current; // never let an earlier progress save land after the final one
    const r = await saveMyProfile(client, draft, { completeOnboarding: true });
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
        <View style={styles.list} accessibilityLabel="How do you eat?">
          <Text style={type.muted}>Choose all that apply — for example Non-vegetarian and Vegetarian to see both.</Text>
          {USER_DIETS.map((d) => (
            <Choice key={d} multi selected={draft.diets.includes(d)} onPress={() => set({ diets: toggleDiet(draft.diets, d) })} {...USER_DIET_LABELS[d]} />
          ))}
        </View>
      )}

      {step.key === 'allergies' && (
        <View style={styles.list}>
          <Text style={type.muted}>Select ingredients you’re allergic to. We’ll try to exclude them from your recipes. Skip if none.</Text>
          <View style={styles.grid}>
            {ALLERGENS.map((a) => (
              <View key={a} style={styles.cell}>
                <Choice multi selected={draft.allergies.includes(a)} onPress={() => set({ allergies: toggle(draft.allergies, a) })} label={ALLERGEN_LABELS[a]} />
              </View>
            ))}
          </View>
          <TagInput
            label="Other allergies"
            help="Type an ingredient and tap Add. We match it against recipe ingredients, but please always double-check."
            values={draft.customAllergies}
            onChange={(customAllergies) => set({ customAllergies })}
            placeholder="e.g. coconut, celery"
            max={20}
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
          <Text style={[type.small, styles.note]}>Please note: {ALLERGY_DISCLAIMER}</Text>
        </View>
      )}

      {step.key === 'cuisines' && (
        <View style={styles.list}>
          <Text style={type.muted}>Pick as many as you like — optional. We’ll show these more often, alongside some variety.</Text>
          <TextInput
            accessibilityLabel="Search cuisines"
            value={cuisineQuery}
            onChangeText={setCuisineQuery}
            placeholder="Search cuisines"
            placeholderTextColor={colors.textSubtle}
            style={styles.search}
          />
          {!q ? (
            <Choice
              multi
              selected={allCuisines}
              onPress={() => set(allCuisines ? { cuisines: [] } : { cuisines: [...CUISINES], avoidCuisines: [] })}
              label="All cuisines"
            />
          ) : null}
          {indian.length > 0 && (
            <>
              <Text style={styles.group}>INDIAN</Text>
              <View style={styles.grid}>{indian.map(cuisineCell)}</View>
            </>
          )}
          {international.length > 0 && (
            <>
              <Text style={styles.group}>INTERNATIONAL</Text>
              <View style={styles.grid}>{international.map(cuisineCell)}</View>
            </>
          )}
          {!q && hiddenInternational > 0 ? (
            <Button title={`Explore more cuisines (${hiddenInternational})`} variant="ghost" onPress={() => setMoreCuisines(true)} />
          ) : null}
          {!q || 'other cuisines'.includes(q) ? <View style={styles.grid}>{cuisineCell('other')}</View> : null}
          <Button
            title={showAvoid ? 'Hide cuisines to skip' : `Any cuisines you’d rather skip?${draft.avoidCuisines.length ? ` (${draft.avoidCuisines.length})` : ''}`}
            variant="ghost"
            onPress={() => setShowAvoid(!showAvoid)}
          />
          {showAvoid ? (
            <View style={{ gap: spacing.sm }}>
              <Text style={type.small}>We’ll show these less often in your picks. You can still find them in Discover.</Text>
              <View style={styles.grid}>
                {CUISINES.filter((c) => c !== 'other' && !draft.cuisines.includes(c)).map((c) => (
                  <View key={c} style={styles.cell}>
                    <Choice
                      multi
                      selected={draft.avoidCuisines.includes(c)}
                      onPress={() => set({ avoidCuisines: toggle(draft.avoidCuisines, c) })}
                      label={draft.avoidCuisines.includes(c) ? `✕ ${CUISINE_LABELS[c]}` : CUISINE_LABELS[c]}
                    />
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      )}

      {step.key === 'goals' && (
        <View style={styles.list}>
          <Text style={type.title}>What are you mainly looking for?</Text>
          <Text style={type.muted}>We’ll put matching recipes first in your daily picks and meal plans. You can change this any time.</Text>
          <Text style={type.small}>Choose one or more (lose weight and gain weight can’t be combined).</Text>
          <View accessibilityLabel="Main focus" style={styles.list}>
            {FOOD_FOCUSES.map((f) => (
              <Choice key={f} multi selected={draft.foodFocuses.includes(f)} onPress={() => set({ foodFocuses: toggleFoodFocus(draft.foodFocuses, f) })} label={FOOD_FOCUS_LABELS[f]} hint={FOOD_FOCUS_HINTS[f]} />
            ))}
          </View>
          {draft.foodFocuses.includes('lose_weight') || draft.foodFocuses.includes('gain_weight') ? <Text style={type.small}>{FOOD_FOCUS_NOTE}</Text> : null}
          <Text style={[type.title, { marginTop: spacing.lg }]}>Anything else that matters to you?</Text>
          <Text style={type.muted}>Optional. Choose as many as you like.</Text>
          {GOALS.map((g) => (
            <Choice key={g} multi selected={draft.goals.includes(g)} onPress={() => set({ goals: toggle(draft.goals, g) })} label={GOAL_LABELS[g]} hint={GOAL_HINTS[g]} />
          ))}
        </View>
      )}

      {step.key === 'household' && (
        <View style={styles.list}>
          <Text style={type.title}>How many people do you usually cook for?</Text>
          <Text style={type.small}>We’ll scale ingredient quantities to this. Nutrition is always shown per serving.</Text>
          <View style={styles.stepper}>
            <Button title="−" variant="secondary" disabled={draft.householdSize <= 1} onPress={() => set({ householdSize: Math.max(1, draft.householdSize - 1) })} />
            <Text style={[type.display, { minWidth: 40, textAlign: 'center' }]} accessibilityLiveRegion="polite">
              {draft.householdSize}
            </Text>
            <Button title="+" variant="secondary" disabled={draft.householdSize >= 20} onPress={() => set({ householdSize: Math.min(20, draft.householdSize + 1) })} />
          </View>

          <Text style={type.title}>How much time do you usually have to cook?</Text>
          <View style={styles.grid}>
            {COOKING_TIME_PREFERENCES.map((t) => (
              <View key={t} style={styles.cell}>
                <Choice selected={draft.cookingTime === t} onPress={() => set({ cookingTime: t })} label={COOKING_TIME_LABELS[t]} />
              </View>
            ))}
          </View>

          <Text style={type.title}>What’s your cooking budget?</Text>
          <Text style={type.small}>We’ll prioritise recipes using ingredients that fit your budget.</Text>
          {BUDGET_BANDS.map((b) => (
            <Choice key={b} selected={draft.budget === b} onPress={() => set({ budget: b })} {...BUDGET_LABELS[b]} />
          ))}

          <Text style={type.title}>Any ingredients you don’t enjoy?</Text>
          <TagInput
            label="Ingredients to avoid"
            help="Add ingredients you’d prefer to avoid. These are preferences, not allergies."
            values={draft.dislikedIngredients}
            onChange={(dislikedIngredients) => set({ dislikedIngredients })}
            placeholder="e.g. brinjal"
            suggestions={DISLIKE_SUGGESTIONS}
          />

          <View style={styles.optional}>
            <Text style={styles.group}>OPTIONAL — HELPS US SUIT YOUR KITCHEN</Text>
            <Text style={type.title}>How comfortable are you with cooking?</Text>
            {COOKING_SKILLS.map((k) => (
              <Choice key={k} selected={draft.cookingSkill === k} onPress={() => set({ cookingSkill: draft.cookingSkill === k ? null : k })} {...COOKING_SKILL_LABELS[k]} />
            ))}
            <Text style={type.title}>What equipment do you have in your kitchen?</Text>
            <Text style={type.small}>Select the equipment you commonly use.</Text>
            <View style={styles.grid}>
              {KITCHEN_EQUIPMENT.map((k) => (
                <View key={k} style={styles.cell}>
                  <Choice multi selected={draft.kitchenEquipment.includes(k)} onPress={() => set({ kitchenEquipment: toggle(draft.kitchenEquipment, k) })} label={EQUIPMENT_LABELS[k]} />
                </View>
              ))}
            </View>
            <Text style={type.title}>How spicy do you like your food?</Text>
            <View style={styles.grid}>
              {SPICE_LEVELS.map((k) => (
                <View key={k} style={styles.cell}>
                  <Choice selected={draft.spiceLevel === k} onPress={() => set({ spiceLevel: draft.spiceLevel === k ? null : k })} label={SPICE_LABELS[k]} />
                </View>
              ))}
            </View>
          </View>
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
        {!editing && !isLast ? (
          <View style={{ flex: 1 }}>
            <Button title="Skip for now" variant="ghost" onPress={skip} disabled={busy} />
          </View>
        ) : null}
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
  note: { backgroundColor: colors.surfaceMuted, borderRadius: radius.xl, padding: spacing.lg },
  group: { ...type.eyebrow },
  optional: { gap: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.xl, marginTop: spacing.md },
  search: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    color: colors.text,
    backgroundColor: colors.surface,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  footer: { flexDirection: 'row', gap: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.xl },
});
