import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { ShareBirthday } from "@/components/ShareBirthday";
import { ageOn, WORLDS } from "@/constants/planetBirthdays";
import { useColors } from "@/hooks/useColors";

/** How old someone is on each planet, counted in that planet's own years. */
export function PlanetAges({ birthday, now }: { birthday: Date; now: Date }) {
  const colors = useColors();
  return (
    <View style={styles.wrap}>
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
  age: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  name: { fontSize: 16, lineHeight: 22, fontFamily: "Jost_400Regular" },
  number: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: "Jost_600SemiBold",
    fontVariant: ["tabular-nums"],
  },
});
