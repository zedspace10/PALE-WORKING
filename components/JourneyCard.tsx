import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { CalmPressable } from "@/components/CalmPressable";
import { EarthGlobe } from "@/components/EarthGlobe";
import { calmSurface } from "@/constants/ui";
import { useColors } from "@/hooks/useColors";

/** On You: from where you are, out to everything we can see. */
export function JourneyCard() {
  const colors = useColors();
  const router = useRouter();
  return (
    <CalmPressable
      onPress={() => router.push("/journey")}
      accessibilityRole="button"
      accessibilityHint="About a minute, from Earth to everything we can see"
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.luminousBorder },
      ]}
    >
      <EarthGlobe diameter={72} />
      <View style={styles.copy}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Zoom out from here
        </Text>
        <Text style={[styles.line, { color: colors.mutedForeground }]}>
          One minute, from Earth to everything we can see
        </Text>
      </View>
    </CalmPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    ...calmSurface,
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    padding: 18,
    marginBottom: 32,
  },
  copy: { flex: 1, gap: 2 },
  title: { fontSize: 20, lineHeight: 27, fontFamily: "Jost_600SemiBold" },
  line: { fontSize: 16, lineHeight: 23, fontFamily: "Jost_400Regular" },
});
