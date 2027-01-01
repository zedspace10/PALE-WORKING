import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  EARTH_ORBIT_KM_S,
  earthSpinPerHour,
  kmAtStop,
  ordinal,
  SUN_GALACTIC_KM_S,
  type Lap,
  type YouStop,
} from "@/constants/youFacts";
import { useColors } from "@/hooks/useColors";

interface Props {
  stop: YouStop;
  /** Their latitude, only if they have already shared it for Tonight's Sky. */
  lat: number | null;
  lap: Lap | null;
}

/** How far each kind of movement has carried you since you came to this page, counting up. */
export function SinceYouOpened({ stop, lat, lap }: Props) {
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

  // One sentence: what the number is, and how fast. On the Sun's stop, where they are in their lap.
  const words =
    stop === 0
      ? `around the Milky Way since you opened this page, at ${SUN_GALACTIC_KM_S} km a second.`
      : stop === 1
        ? `around the Sun since you opened this page, at ${Math.round(EARTH_ORBIT_KM_S)} km a second.${
            lap
              ? `\nYou are ${lap.daysIn} ${lap.daysIn === 1 ? "day" : "days"} into your ${ordinal(lap.number)} lap.`
              : ""
          }`
        : lat === null
          ? `as Earth turned since you opened this page, at ${earthSpinPerHour(0)} km an hour on the equator. Nearer a pole, it is less.`
          : `as Earth turned since you opened this page, at ${earthSpinPerHour(lat)} km an hour where you are.`;

  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityLabel={`You have been moving ${words}`}
    >
      <Text style={[styles.km, { color: colors.foreground }]}>
        {kmAtStop(stop, ms, lat)} km
      </Text>
      <Text style={[styles.line, { color: colors.mutedForeground }]}>
        {words}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Room for the longest sentence, so the page below never jumps between stops.
  wrap: { marginTop: 12, marginBottom: 16, minHeight: 130 },
  line: { fontSize: 16, lineHeight: 23, fontFamily: "Jost_400Regular" },
  km: {
    fontSize: 48,
    lineHeight: 58,
    fontFamily: "Jost_500Medium",
    fontVariant: ["lining-nums", "tabular-nums"],
  },
});
