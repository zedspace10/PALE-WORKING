import React, { useMemo } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { formatApproximateDistance } from "@/constants/personalInsights";
import { bigKmWords } from "@/constants/youFacts";
import { useColors } from "@/hooks/useColors";
import { CARD_H, CARD_W, useSharePicture } from "@/hooks/useSharePicture";

interface Props {
  sunKm: number;
  galaxyKm: number;
  trips: number;
}

/** A few fixed stars, the same every time, so the card looks like NOURI. */
function cardStars() {
  const stars: { x: number; y: number; r: number; o: number }[] = [];
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 70; i++) {
    stars.push({
      x: next() * CARD_W,
      y: next() * CARD_H,
      r: 0.4 + next() ** 6 * 1.3,
      o: 0.25 + next() ** 3 * 0.6,
    });
  }
  return stars;
}

/**
 * Makes a picture of the person's numbers and opens the share sheet. Only the numbers go on
 * it, never the birthday, and nothing leaves the phone unless they choose where to send it.
 */
export function ShareYourNumbers({ sunKm, galaxyKm, trips }: Props) {
  const colors = useColors();
  const { cardRef, busy, problem, share } =
    useSharePicture("Share your numbers");
  const stars = useMemo(cardStars, []);

  if (Platform.OS === "web") return null;

  return (
    <View>
      <TouchableOpacity
        onPress={share}
        disabled={busy}
        accessibilityRole="button"
        accessibilityHint="Makes a picture of your numbers to share"
        style={styles.button}
      >
        <Text style={[styles.buttonText, { color: colors.foreground }]}>
          {busy ? "Making your picture" : "Share how far you have come"}
        </Text>
      </TouchableOpacity>
      {problem ? (
        <Text style={[styles.problem, { color: colors.mutedForeground }]}>
          {problem}
        </Text>
      ) : null}

      {/* Drawn off screen, only to be saved as a picture. */}
      <View style={styles.offscreen} pointerEvents="none">
        <View
          ref={cardRef}
          collapsable={false}
          style={[styles.card, { backgroundColor: colors.background }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {stars.map((s, i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                left: s.x,
                top: s.y,
                width: s.r * 2,
                height: s.r * 2,
                borderRadius: s.r,
                backgroundColor: "#DDE8F5",
                opacity: s.o,
              }}
            />
          ))}

          <Text style={[styles.brand, { color: colors.mutedForeground }]}>
            NOURI
          </Text>

          <View style={styles.dotWrap}>
            <View style={[styles.dotGlow, { backgroundColor: "#FFFFFF" }]} />
            <View style={[styles.dot, { backgroundColor: "#FFFFFF" }]} />
          </View>

          <Text style={[styles.since, { color: colors.mutedForeground }]}>
            Since I was born
          </Text>

          <Text style={[styles.big, { color: colors.primary }]}>
            {formatApproximateDistance(sunKm)} km
          </Text>
          <Text style={[styles.label, { color: colors.foreground }]}>
            around the Sun, with Earth
          </Text>

          <Text style={[styles.big, styles.second, { color: colors.primary }]}>
            {bigKmWords(galaxyKm)} km
          </Text>
          <Text style={[styles.label, { color: colors.foreground }]}>
            around the galaxy, with the Sun
          </Text>

          <Text style={[styles.trips, { color: colors.mutedForeground }]}>
            {trips} {trips === 1 ? "trip" : "trips"} around the Sun so far
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 50, justifyContent: "center", paddingVertical: 8 },
  buttonText: {
    fontSize: 20,
    lineHeight: 28,
    fontFamily: "YsabeauOffice_500Medium",
  },
  problem: {
    fontSize: 14,
    fontFamily: "YsabeauOffice_500Medium",
    marginTop: 4,
  },
  offscreen: { position: "absolute", left: -10_000, top: 0 },
  card: {
    width: CARD_W,
    height: CARD_H,
    paddingHorizontal: 30,
    paddingTop: 26,
    overflow: "hidden",
  },
  brand: {
    fontSize: 12,
    fontFamily: "YsabeauOffice_600SemiBold",
  },
  dotWrap: {
    marginTop: 52,
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  dotGlow: {
    position: "absolute",
    width: 22,
    height: 22,
    borderRadius: 11,
    opacity: 0.18,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  since: {
    marginTop: 28,
    fontSize: 12,
    fontFamily: "YsabeauOffice_600SemiBold",
  },
  big: {
    marginTop: 12,
    fontSize: 28,
    fontFamily: "YsabeauOffice_700Bold",
  },
  second: { marginTop: 22 },
  label: {
    marginTop: 4,
    fontSize: 16,
    fontFamily: "YsabeauOffice_500Medium",
  },
  trips: {
    position: "absolute",
    left: 30,
    bottom: 28,
    fontSize: 14,
    fontFamily: "YsabeauOffice_500Medium",
  },
});
