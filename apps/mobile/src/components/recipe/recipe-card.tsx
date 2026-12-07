import { router } from 'expo-router';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { shadows } from '@tasty365/design';
import { HEALTH_TAG_RULES, type Recipe } from '@tasty365/core';
import { Press3D } from '@/components/press3d';
import { colors, radius, spacing, type, fonts } from '@/theme';
import { RecipePhoto } from './recipe-photo';
import { VegMark } from './veg-mark';

/**
 * Photo-first recipe card (same look as the website): a rounded photo with a quiet tag,
 * the title and "X min · Y kcal" underneath. `compact` is a borderless thumbnail row for lists.
 * The photo sits on a soft 3D shadow and the card leans toward the finger when pressed.
 */
export function RecipeCard({ recipe, eyebrow, compact, style }: { recipe: Recipe; eyebrow?: string; compact?: boolean; style?: StyleProp<ViewStyle> }) {
  const tag = recipe.healthTags.find((t) => t !== 'lighter_portion' && t !== 'lower_saturated_fat') ?? recipe.healthTags[0];
  const meta = `${recipe.totalMinutes} min · ${recipe.nutrition.perServing.kcal} kcal`;
  return (
    <Press3D
      accessibilityRole="link"
      accessibilityLabel={`${recipe.title}, ${recipe.totalMinutes} minutes`}
      onPress={() => router.push(`/recipe/${recipe.slug}`)}
      tilt={compact ? 3 : undefined}
      elevation={null}
      pressedElevation={null}
      style={[compact ? styles.row : styles.card, style]}>
      {compact ? (
        <>
          <RecipePhoto recipe={recipe} emojiSize={30} style={styles.thumb} />
          <View style={styles.rowBody}>
            {eyebrow ? <Text style={type.eyebrow}>{eyebrow}</Text> : null}
            <View style={styles.titleRow}>
              <VegMark diet={recipe.diet} />
              <Text style={[type.label, styles.title]} numberOfLines={2}>
                {recipe.title}
              </Text>
            </View>
            <Text style={type.small} numberOfLines={1}>
              {meta}
              {tag ? ` · ${HEALTH_TAG_RULES[tag].label}` : ''}
            </Text>
          </View>
        </>
      ) : (
        <>
          <View style={styles.photoShadow}>
            <RecipePhoto recipe={recipe} emojiSize={44} style={styles.photo} />
            {tag ? (
              <Text style={styles.tag} numberOfLines={1}>
                {HEALTH_TAG_RULES[tag].label}
              </Text>
            ) : null}
          </View>
          {eyebrow ? <Text style={type.eyebrow}>{eyebrow}</Text> : null}
          <View style={styles.titleRow}>
            <VegMark diet={recipe.diet} />
            <Text style={[type.label, styles.title]} numberOfLines={2}>
              {recipe.title}
            </Text>
          </View>
          <Text style={type.small}>{meta}</Text>
        </>
      )}
    </Press3D>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  photoShadow: { borderRadius: radius.xl, marginBottom: spacing.xs, boxShadow: shadows.md },
  photo: { aspectRatio: 4 / 5, borderRadius: radius.xl },
  tag: {
    position: 'absolute',
    left: spacing.sm,
    top: spacing.sm,
    maxWidth: '85%',
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 11,
    fontFamily: fonts.semibold,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
    boxShadow: shadows.sm,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  thumb: { width: 76, height: 76, borderRadius: radius.lg, boxShadow: shadows.sm },
  rowBody: { flex: 1, gap: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { fontFamily: fonts.display, fontSize: 16, lineHeight: 21, flex: 1 },
});
