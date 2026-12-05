import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatWeek } from '@tasty365/core';
import { colors, spacing, type, fonts } from '@/theme';

export function WeekNav({ start, onPrev, onNext, onToday, isCurrent }: { start: string; onPrev: () => void; onNext: () => void; onToday: () => void; isCurrent: boolean }) {
  return (
    <View style={styles.row}>
      <Pressable onPress={onPrev} accessibilityRole="button" accessibilityLabel="Previous week" hitSlop={10} style={styles.arrow}>
        <Text style={styles.arrowText}>‹</Text>
      </Pressable>
      <Text style={[type.label, styles.label]} accessibilityLiveRegion="polite">
        {formatWeek(start)}
      </Text>
      <Pressable onPress={onNext} accessibilityRole="button" accessibilityLabel="Next week" hitSlop={10} style={styles.arrow}>
        <Text style={styles.arrowText}>›</Text>
      </Pressable>
      {!isCurrent && (
        <Pressable onPress={onToday} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.today}>This week</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  arrow: { paddingHorizontal: spacing.sm },
  arrowText: { fontSize: 28, color: colors.primary, lineHeight: 30 },
  label: { fontFamily: fonts.regular, fontSize: 16, minWidth: 120, textAlign: 'center' },
  today: { color: colors.primary, fontFamily: fonts.semibold },
});
