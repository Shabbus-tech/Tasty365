import { StyleSheet, Text, View } from 'react-native';
import { formatAmount, shortIngredientName, stepActions, type Recipe } from '@tasty365/core';
import { colors, fonts, radius, spacing, type } from '@/theme';

/**
 * One method step: one action per line, the exact ingredients it uses (at the chosen servings)
 * and how long it takes. `large` is for cooking mode.
 */
export function StepBody({
  recipe,
  index,
  uses,
  servings = recipe.servings,
  large = false,
  showTime = true,
}: {
  recipe: Recipe;
  index: number;
  uses: readonly number[];
  servings?: number;
  large?: boolean;
  showTime?: boolean;
}) {
  const step = recipe.steps[index]!;
  const actions = stepActions(step.text);
  const text = large ? styles.large : type.body;
  return (
    <View style={{ gap: spacing.sm, flex: 1 }}>
      {actions.map((a, i) => (
        <View key={i} style={styles.action}>
          {actions.length > 1 ? <View style={[styles.dot, large && { marginTop: 14 }]} /> : null}
          <Text style={[text, { flex: 1 }]}>{a}</Text>
        </View>
      ))}
      {(uses.length > 0 || (showTime && step.minutes)) && (
        <View style={styles.chips} accessibilityLabel={`Uses: ${uses.map((i) => shortIngredientName(recipe.ingredients[i]!.name)).join(', ')}`}>
          {showTime && step.minutes ? <Text style={[styles.chip, styles.time]}>⏱ {step.minutes} min</Text> : null}
          {uses.map((i) => {
            const l = recipe.ingredients[i]!;
            return (
              <Text key={i} style={styles.chip}>
                <Text style={{ fontFamily: fonts.semibold }}>{formatAmount(l, recipe.servings, servings)}</Text> {shortIngredientName(l.name)}
              </Text>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  action: { flexDirection: 'row', gap: spacing.sm },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary, marginTop: 9 },
  large: { fontFamily: fonts.regular, fontSize: 22, lineHeight: 32, color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.text,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  time: { backgroundColor: colors.accentSoft, color: colors.accentText, fontFamily: fonts.semibold },
});
