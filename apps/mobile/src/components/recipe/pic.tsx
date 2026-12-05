import { StyleSheet, Text, View } from "react-native";
import { ingredientEmoji } from "@tasty365/content";
import { colors } from "@/theme";

/** A small picture tile for an ingredient (or any emoji), like a thumbnail beside its name. */
export function Pic({
  emoji,
  ingredient,
  size = 36,
}: {
  emoji?: string;
  ingredient?: string;
  size?: number;
}) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: size * 0.28 },
      ]}
    >
      <Text style={{ fontSize: size * 0.5 }}>
        {emoji ?? ingredientEmoji(ingredient ?? "")}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
});
