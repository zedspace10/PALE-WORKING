import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { kmSinceOpening } from "@/constants/youFacts";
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
      accessibilityLabel="You have been moving around the Milky Way since you opened this page."
    >
      <Text style={[styles.km, { color: colors.foreground }]}>
        {kmSinceOpening(ms)} km
      </Text>
      <Text style={[styles.line, { color: colors.mutedForeground }]}>
        around the Milky Way since you opened this page
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 18, marginBottom: 22 },
  line: { fontSize: 16, lineHeight: 23, fontFamily: "Jost_400Regular" },
  km: {
    fontSize: 48,
    lineHeight: 58,
    fontFamily: "Jost_500Medium",
    fontVariant: ["lining-nums", "tabular-nums"],
  },
});
