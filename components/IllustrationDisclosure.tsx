import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface Props {
  explanation: string;
}

export function IllustrationDisclosure({ explanation }: Props) {
  const colors = useColors();

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Illustrative, not to scale. ${explanation}`}
      style={styles.container}
    >
      <Text style={[styles.words, { color: colors.mutedForeground }]}>
        Illustration, not to scale
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center" },
  words: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: "YsabeauOffice_500Medium",
  },
});
