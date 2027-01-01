import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { ShareBirthday } from "@/components/ShareBirthday";
import {
  birthdayWords,
  comingBirthdays,
  whenWords,
} from "@/constants/planetBirthdays";
import { useColors } from "@/hooks/useColors";

/** The next birthday someone has, on whichever planet it falls. There is always one coming. */
export function NextBirthday({ birthday, now }: { birthday: Date; now: Date }) {
  const colors = useColors();
  const [next] = comingBirthdays(birthday, now, 1);
  const words = birthdayWords(next, now);
  const today = whenWords(next.day, now) === "today";

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>
        {today ? "Today" : "Coming up for you"}
      </Text>
      <Text
        style={[
          styles.title,
          { color: today ? colors.primary : colors.foreground },
        ]}
      >
        {words.title}
      </Text>
      <Text style={[styles.line, { color: colors.foreground }]}>
        {words.line}
      </Text>
      {today ? (
        <ShareBirthday birthday={birthday} now={now} today={next} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 26 },
  label: { fontSize: 16, lineHeight: 23, fontFamily: "Jost_400Regular" },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontFamily: "Jost_500Medium",
    marginTop: 2,
  },
  line: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "Jost_400Regular",
    marginTop: 6,
  },
});
