import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, type } from '@/theme';

/** Daily pick card with the Indian veg (green) / non-veg (red) mark. */
export function PickCard({ mark, label }: { mark: 'veg' | 'non_veg'; label: string }) {
  const tint = mark === 'veg' ? colors.veg : colors.nonVeg;
  return (
    <View style={styles.card}>
      <View style={styles.image} />
      <View style={styles.row}>
        <View
          style={[styles.mark, { borderColor: tint }]}
          accessibilityRole="image"
          accessibilityLabel={mark === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}>
          <View style={[styles.dot, { backgroundColor: tint }]} />
        </View>
        <Text style={type.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  image: { aspectRatio: 16 / 9, backgroundColor: colors.surfaceMuted },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  mark: { width: 18, height: 18, borderWidth: 2, borderRadius: 3, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
