import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { kmSinceOpening, SUN_GALACTIC_KM_S } from "@/constants/youFacts";
import { useColors } from "@/hooks/useColors";

/** How far the Sun has carried you around the galaxy since you came to this page, counting up. */
export function SinceYouOpened() {
  const colors = useColors();
  const [ms, setMs] = useState(0);

  // Starts again each time the tab is opened, and stops while another tab is showing.
  useFocusEffect(
    useCallback(() => {
      const opened = Date.now();
      setMs(0);
      const id = setInterval(() => setMs(Date.now() - opened), 200);
      return () => clearInterval(id);
    }, []),
  );

  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityLabel={`Since you opened this page, you have been moving around the Milky Way at about ${SUN_GALACTIC_KM_S} kilometres every second.`}
    >
      <Text style={[styles.line, { color: colors.mutedForeground }]}>
        Since you opened this page, you moved
      </Text>
      <Text style={[styles.km, { color: colors.foreground }]}>
        {kmSinceOpening(ms)} km
      </Text>
      <Text style={[styles.line, { color: colors.mutedForeground }]}>
        around the Milky Way.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 18, marginBottom: 30 },
  line: { fontSize: 16, lineHeight: 24, fontFamily: "Inter_400Regular" },
  km: {
    fontSize: 44,
    lineHeight: 54,
    letterSpacing: -1,
    fontFamily: "Inter_600SemiBold",
    fontVariant: ["tabular-nums"],
  },
});
