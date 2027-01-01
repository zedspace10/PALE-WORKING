import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { ShareBirthday } from "@/components/ShareBirthday";
import {
  birthdayWords,
  type PlanetBirthday,
} from "@/constants/planetBirthdays";
import { calmSurface } from "@/constants/ui";
import { useColors } from "@/hooks/useColors";

/** Only on the day itself: a birthday on whichever planet it falls, made something of. */
export function BirthdayToday({
  birthday,
  next,
  now,
}: {
  birthday: Date;
  next: PlanetBirthday;
  now: Date;
}) {
  const colors = useColors();
  const words = birthdayWords(next, now);
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.primary + "88" },
      ]}
    >
      <Text style={[styles.title, { color: colors.primary }]}>
        {words.title}
      </Text>
      <Text style={[styles.line, { color: colors.foreground }]}>
        {words.line}
      </Text>
      <ShareBirthday birthday={birthday} now={now} today={next} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...calmSurface, padding: 20, marginBottom: 14, gap: 4 },
  title: { fontSize: 22, lineHeight: 29, fontFamily: "YsabeauOffice_700Bold" },
  line: { fontSize: 16, lineHeight: 24, fontFamily: "YsabeauOffice_500Medium" },
});
