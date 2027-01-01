import React from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { BirthdayCard } from "@/components/BirthdayCard";
import type { PlanetBirthday } from "@/constants/planetBirthdays";
import { useColors } from "@/hooks/useColors";
import { useSharePicture } from "@/hooks/useSharePicture";

interface Props {
  birthday: Date;
  now: Date;
  today: PlanetBirthday | null;
}

/** "Share it" on the day, "Share my ages" beside the list. Phones only, like the share sheet. */
export function ShareBirthday({ birthday, now, today }: Props) {
  const colors = useColors();
  const { cardRef, busy, problem, share } = useSharePicture(
    today ? "Share your birthday" : "Share your ages",
  );
  if (Platform.OS === "web") return null;

  return (
    <View>
      <TouchableOpacity
        onPress={share}
        disabled={busy}
        accessibilityRole="button"
        accessibilityHint="Makes a picture to share. Your date of birth is not on it."
        style={styles.link}
      >
        <Text style={[styles.text, { color: colors.primary }]}>
          {busy ? "Making your picture" : today ? "Share it" : "Share my ages"}
        </Text>
      </TouchableOpacity>
      {problem ? (
        <Text style={[styles.problem, { color: colors.mutedForeground }]}>
          {problem}
        </Text>
      ) : null}
      {/* Drawn off screen, only to be saved as a picture. */}
      <View style={styles.offscreen} pointerEvents="none">
        <BirthdayCard
          ref={cardRef}
          birthday={birthday}
          now={now}
          today={today}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start" },
  text: { fontSize: 16, fontFamily: "YsabeauOffice_600SemiBold" },
  problem: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: "YsabeauOffice_500Medium",
  },
  offscreen: { position: "absolute", left: -10_000, top: 0 },
});
