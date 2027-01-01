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
      <Text style={[styles.line, { color: colors.foreground }]}>
        {`Since you opened this page,\nyou have come ${kmSinceOpening(ms)} km\naround the Milky Way.`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Three set lines, so neither the words nor the page move as the number grows.
  wrap: { marginTop: 14, marginBottom: 20, minHeight: 102 },
  line: {
    fontSize: 24,
    lineHeight: 34,
    fontFamily: "Marcellus_400Regular",
    fontVariant: ["lining-nums", "tabular-nums"],
  },
});
