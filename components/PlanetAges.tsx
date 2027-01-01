import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { ShareBirthday } from "@/components/ShareBirthday";
import {
  ageOn,
  birthdayWords,
  WORLDS,
  type PlanetBirthday,
} from "@/constants/planetBirthdays";
import { useColors } from "@/hooks/useColors";

/** How old someone is on each planet, counted in that planet's own years. */
export function PlanetAges({
  birthday,
  now,
  next,
}: {
  birthday: Date;
  now: Date;
  /** The next birthday, unless it is today and already has a card of its own. */
  next: PlanetBirthday | null;
}) {
  const colors = useColors();
  return (
    <View style={styles.wrap}>
      {next ? (
        <Text style={[styles.next, { color: colors.foreground }]}>
          {birthdayWords(next, now).line}
        </Text>
      ) : null}
      {WORLDS.map((w) => (
        <View key={w.name} accessible style={styles.age}>
          <Text style={[styles.name, { color: colors.mutedForeground }]}>
            {w.name}
          </Text>
          <Text style={[styles.number, { color: colors.foreground }]}>
            {ageOn(w, birthday, now)}
          </Text>
        </View>
      ))}
      <ShareBirthday birthday={birthday} now={now} today={null} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: 14 },
  next: {
    fontSize: 16,
    lineHeight: 23,
    fontFamily: "Marcellus_400Regular",
    marginBottom: 8,
  },
  age: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  name: { fontSize: 16, lineHeight: 22, fontFamily: "Marcellus_400Regular" },
  number: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: "Marcellus_400Regular",
    fontVariant: ["tabular-nums"],
  },
});
