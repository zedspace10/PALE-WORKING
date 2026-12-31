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

const WHERE = [
  "around the Milky Way.",
  "around the Sun.",
  "as Earth turns.",
] as const;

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

  const note =
    stop === 0
      ? `About ${SUN_GALACTIC_KM_S} km every second.`
      : stop === 1
        ? `About ${Math.round(EARTH_ORBIT_KM_S)} km every second.${
            lap
              ? ` You are ${lap.daysIn} ${lap.daysIn === 1 ? "day" : "days"} into your ${ordinal(lap.number)} lap.`
              : ""
          }`
        : lat === null
          ? `That is at the equator, at about ${earthSpinPerHour(0)} km an hour. The closer you are to a pole, the slower you turn.`
          : `About ${earthSpinPerHour(lat)} km an hour, where you are.`;

  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityLabel={`Since you opened this page, you have been moving ${WHERE[stop]} ${note}`}
    >
      <Text style={[styles.line, { color: colors.mutedForeground }]}>
        Since you opened this page, you moved
      </Text>
      <Text style={[styles.km, { color: colors.foreground }]}>
        {kmAtStop(stop, ms, lat)} km
      </Text>
      <Text style={[styles.line, { color: colors.mutedForeground }]}>
        {WHERE[stop]}
      </Text>
      <Text style={[styles.note, { color: colors.foreground }]}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Room for the longest note, so the page below never jumps between stops.
  wrap: { marginTop: 14, marginBottom: 24, minHeight: 174 },
  line: { fontSize: 16, lineHeight: 24, fontFamily: "Inter_400Regular" },
  km: {
    fontSize: 52,
    lineHeight: 60,
    letterSpacing: -1,
    fontFamily: "Newsreader_400Regular",
    fontVariant: ["lining-nums", "tabular-nums"],
  },
  note: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "Inter_400Regular",
    marginTop: 14,
  },
});
