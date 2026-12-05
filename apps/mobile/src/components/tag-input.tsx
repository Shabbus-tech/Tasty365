import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { normaliseFreeTextList } from '@tasty365/core';
import { colors, radius, spacing, type, fonts } from '@/theme';
import { Button } from './ui';

/** Free-text list entered as removable chips, with optional one-tap suggestions. */
export function TagInput({
  label,
  help,
  values,
  onChange,
  placeholder,
  suggestions = [],
  max = 50,
}: {
  label: string;
  help?: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
  max?: number;
}) {
  const [text, setText] = useState('');
  const add = (raw: string) => {
    onChange(normaliseFreeTextList([...values, ...raw.split(',')]).map((v) => v.slice(0, 40)).slice(0, max));
    setText('');
  };
  const remaining = suggestions.filter((s) => !values.includes(s.toLowerCase()));
  return (
    <View style={{ gap: spacing.sm }}>
      <Text style={type.label}>{label}</Text>
      {help ? <Text style={type.small}>{help}</Text> : null}
      <View style={styles.row}>
        <TextInput
          accessibilityLabel={label}
          value={text}
          onChangeText={(t) => (t.includes(',') ? add(t) : setText(t))}
          onSubmitEditing={() => text.trim() && add(text)}
          submitBehavior="submit"
          returnKeyType="done"
          placeholder={placeholder}
          placeholderTextColor={colors.textSubtle}
          maxLength={40}
          style={styles.input}
        />
        <View style={{ width: 80 }}>
          <Button title="Add" variant="secondary" disabled={!text.trim()} onPress={() => add(text)} />
        </View>
      </View>
      {values.length > 0 ? (
        <View style={styles.chips}>
          {values.map((v) => (
            <Pressable
              key={v}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${v}`}
              onPress={() => onChange(values.filter((x) => x !== v))}
              style={styles.chip}>
              <Text style={styles.chipText}>{v}  ✕</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {remaining.length > 0 ? (
        <View style={styles.chips}>
          {remaining.map((s) => (
            <Pressable key={s} accessibilityRole="button" accessibilityLabel={`Add ${s}`} onPress={() => add(s)} style={styles.suggestion}>
              <Text style={type.small}>+ {s}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  input: {
    flex: 1,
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { backgroundColor: colors.secondarySoft, borderRadius: radius.pill, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, minHeight: 36, justifyContent: 'center' },
  chipText: { color: colors.primary, fontFamily: fonts.semibold },
  suggestion: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: radius.pill, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, minHeight: 36, justifyContent: 'center' },
});
