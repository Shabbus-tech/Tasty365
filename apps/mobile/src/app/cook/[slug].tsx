import { useKeepAwake } from "expo-keep-awake";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { logCooked } from "@tasty365/api";
import {
  EQUIPMENT_NEED_EMOJI,
  EQUIPMENT_NEED_LABELS,
  deriveEquipment,
  formatAmount,
  shortIngredientName,
  stepIngredients,
  type EquipmentNeed,
} from "@tasty365/core";
import { getRecipe } from "@tasty365/content";
import { Screen } from "@/components/screen";
import { Button, Notice } from "@/components/ui";
import { useAccount } from "@/lib/account";
import { supabase } from "@/lib/supabase";
import { colors, fonts, radius, spacing, type } from "@/theme";
import { StepBody } from "@/components/recipe/step-body";
import { Pic } from "@/components/recipe/pic";

export default function CookScreen() {
  useKeepAwake();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const recipe = getRecipe(slug);
  const { state } = useAccount();
  const [step, setStep] = useState(-1);
  const [rating, setRating] = useState<number | undefined>();
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);
  const [servings, setServings] = useState(recipe?.servings ?? 1);
  const stepUses = useMemo(
    () => (recipe ? stepIngredients(recipe.steps, recipe.ingredients) : []),
    [recipe],
  );
  const total = recipe?.steps.length ?? 0;
  // Swipe left for the next step, right for the previous one.
  const [swipe] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
      onPanResponderRelease: (_, g) => {
        if (g.dx < -60) setStep((n) => Math.min(total, n + 1));
        else if (g.dx > 60) setStep((n) => Math.max(-1, n - 1));
      },
    }),
  );
  if (!recipe) return null;
  const done = step === total;

  async function save() {
    setStatus("saving");
    const r = await logCooked(supabase!, recipe!.slug, rating);
    if (r.ok) setStatus("saved");
    else {
      setStatus("idle");
      setError(r.error);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen
        options={{ title: recipe.title, presentation: "fullScreenModal" }}
      />
      <Screen hasHeader>
        <StepBar total={total} step={step} onPick={setStep} />

        <View {...swipe.panHandlers} style={{ gap: spacing.lg }}>
          {step === -1 && (
            <View style={{ gap: spacing.md }}>
              <Text style={type.display}>Prepare to cook</Text>
              <View style={styles.servings}>
                <Button
                  title="−"
                  variant="secondary"
                  disabled={servings <= 1}
                  onPress={() => setServings(servings - 1)}
                />
                <Text style={type.label} accessibilityLiveRegion="polite">
                  {servings} {servings === 1 ? "serving" : "servings"}
                </Text>
                <Button
                  title="+"
                  variant="secondary"
                  disabled={servings >= 12}
                  onPress={() => setServings(servings + 1)}
                />
              </View>
              <Text style={type.title}>Ingredients</Text>
              {recipe.ingredients.map((l, i) => (
                <View key={i} style={styles.row}>
                  <Pic ingredient={l.ingredient} />
                  <Text style={[type.body, { flex: 1 }]}>
                    <Text style={type.label}>
                      {formatAmount(l, recipe.servings, servings)}
                    </Text>{" "}
                    {l.name}
                    {l.note ? (
                      <Text style={type.muted}>
                        {"\n"}
                        {l.note}
                      </Text>
                    ) : null}
                  </Text>
                </View>
              ))}
              <Equipment needs={recipe.equipment.uses} />
            </View>
          )}

          {step >= 0 && !done && (
            <View style={{ gap: spacing.lg }} accessibilityLiveRegion="polite">
              <Text style={styles.stepLabel}>
                Step {step + 1} of {total}
              </Text>
              <StepBody
                recipe={recipe}
                index={step}
                uses={stepUses[step] ?? []}
                servings={servings}
                large
                showIngredients={false}
              />
              {(stepUses[step] ?? []).length > 0 && (
                <View style={styles.panel}>
                  <Text style={type.title}>Ingredients</Text>
                  {(stepUses[step] ?? []).map((i) => {
                    const l = recipe.ingredients[i]!;
                    return (
                      <View key={i} style={styles.row}>
                        <Pic ingredient={l.ingredient} />
                        <Text style={[type.body, { flex: 1 }]}>
                          <Text style={type.label}>
                            {formatAmount(l, recipe.servings, servings)}
                          </Text>{" "}
                          {shortIngredientName(l.name)}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}
              <Equipment needs={deriveEquipment([recipe.steps[step]!]).uses} />
            </View>
          )}
        </View>

        {done && (
          <View style={{ gap: spacing.lg, alignItems: "center" }}>
            <Text style={{ fontSize: 56 }}>🎉</Text>
            <Text style={type.display}>Enjoy your meal!</Text>
            {state.status === "signed_in" ? (
              status === "saved" ? (
                <>
                  <Notice>Added to your cooking history. Nice work!</Notice>
                  <Button
                    title="See my 365 Journey"
                    variant="secondary"
                    onPress={() => router.replace("/journey")}
                  />
                </>
              ) : (
                <>
                  <View
                    style={styles.stars}
                    accessibilityRole="radiogroup"
                    accessibilityLabel="Rate this recipe"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Pressable
                        key={n}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: rating === n }}
                        accessibilityLabel={`${n} star${n > 1 ? "s" : ""}`}
                        onPress={() => setRating(n)}
                        hitSlop={8}
                      >
                        <Text
                          style={[
                            styles.star,
                            rating && n <= rating ? styles.starOn : null,
                          ]}
                        >
                          ★
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  {error ? <Notice tone="error">{error}</Notice> : null}
                  <Button
                    title="I cooked this"
                    onPress={save}
                    busy={status === "saving"}
                  />
                </>
              )
            ) : (
              <Button
                title="Sign in to track what you cook"
                variant="secondary"
                onPress={() => router.push("/login")}
              />
            )}
            <Button
              title="Back to recipe"
              variant="ghost"
              onPress={() => router.back()}
            />
          </View>
        )}

        {!done && (
          <View style={styles.footer}>
            <View style={{ flex: 1 }}>
              <Button
                title="Back"
                variant="secondary"
                disabled={step === -1}
                onPress={() => setStep(step - 1)}
              />
            </View>
            <View style={{ flex: 2 }}>
              <Button
                title={
                  step === -1
                    ? "Start"
                    : step === total - 1
                      ? "Finish"
                      : "Next step"
                }
                onPress={() => setStep(step + 1)}
              />
            </View>
          </View>
        )}
      </Screen>
    </View>
  );
}

/** Segments for prepare, each step and done; filled up to where you are, and each one jumps there. */
function StepBar({
  total,
  step,
  onPick,
}: {
  total: number;
  step: number;
  onPick: (n: number) => void;
}) {
  const parts = [-1, ...Array.from({ length: total }, (_, i) => i), total];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.bar}
      accessibilityLabel="Steps"
    >
      {parts.map((n, i) => {
        const label =
          n === -1
            ? "Prepare to cook"
            : n === total
              ? "All done"
              : `Step ${n + 1}`;
        const active = n <= step;
        return (
          <Pressable
            key={n}
            onPress={() => onPick(n)}
            accessibilityRole="button"
            accessibilityLabel={`Go to: ${label}`}
            accessibilityState={{ selected: n === step }}
            style={[
              styles.seg,
              i === 0 && styles.segFirst,
              i === parts.length - 1 && styles.segLast,
              active && styles.segOn,
              n === step && styles.segNow,
            ]}
          >
            <Text style={[styles.segText, active && styles.segTextOn]}>
              {n === -1 ? "⚑" : n === total ? "🍽" : n + 1}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function Equipment({ needs }: { needs: readonly EquipmentNeed[] }) {
  if (needs.length === 0) return null;
  return (
    <View style={styles.panel}>
      <Text style={type.title}>Equipment</Text>
      {needs.map((n) => (
        <View key={n} style={styles.row}>
          <Pic emoji={EQUIPMENT_NEED_EMOJI[n]} />
          <Text style={type.label}>{EQUIPMENT_NEED_LABELS[n]}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexGrow: 1, flexDirection: "row", gap: 3 },
  seg: {
    flexGrow: 1,
    minWidth: 34,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
  },
  segFirst: {
    borderTopLeftRadius: radius.lg,
    borderBottomLeftRadius: radius.lg,
  },
  segLast: {
    borderTopRightRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  segOn: { backgroundColor: colors.primary },
  segNow: { borderWidth: 2, borderColor: colors.primaryPressed },
  segText: { fontFamily: fonts.bold, fontSize: 14, color: colors.textMuted },
  segTextOn: { color: colors.onPrimary },
  servings: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  panel: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  stepLabel: { ...type.eyebrow },
  stepText: {
    fontFamily: fonts.regular,
    fontSize: 24,
    lineHeight: 34,
    color: colors.text,
  },
  footer: { flexDirection: "row", gap: spacing.md, paddingTop: spacing.xl },
  stars: { flexDirection: "row", gap: spacing.sm },
  star: { fontSize: 36, color: colors.border },
  starOn: { color: colors.secondary },
});
