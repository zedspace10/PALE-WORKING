import { LinearGradient } from "expo-linear-gradient";
import React, { forwardRef } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { MILKY_WAY_CREDIT } from "@/constants/pictureCredits";
import {
  ageOn,
  shareWords,
  WORLDS,
  type PlanetBirthday,
} from "@/constants/planetBirthdays";
import { SUN_FROM_CENTRE } from "@/constants/youFacts";
import { CARD_H, CARD_W } from "@/hooks/useSharePicture";
import { useColors } from "@/hooks/useColors";

const GALAXY = 400;
const LEFT = (CARD_W - GALAXY) / 2;
const TOP = -66;
// The same place the dot opens at on the You tab.
const TURN = 62;

interface Props {
  birthday: Date;
  now: Date;
  /** Today's birthday, or null on any other day, when the card shows an age for every planet. */
  today: PlanetBirthday | null;
}

/** The picture someone shares. Ages only: the date of birth is never on it. */
export const BirthdayCard = forwardRef<View, Props>(function BirthdayCard(
  { birthday, now, today },
  ref,
) {
  const colors = useColors();
  const a = (TURN * Math.PI) / 180;
  const r = SUN_FROM_CENTRE * GALAXY;
  const dot = {
    left: LEFT + GALAXY / 2 + r * Math.sin(a),
    top: TOP + GALAXY / 2 - r * Math.cos(a),
  };
  const words = today ? shareWords(today) : null;

  return (
    <View
      ref={ref}
      collapsable={false}
      style={[styles.card, { backgroundColor: colors.background }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Image
        source={require("@/assets/images/milky-way.jpg")}
        style={[styles.galaxy, { transform: [{ rotate: `${TURN}deg` }] }]}
      />
      <LinearGradient
        colors={["rgba(5,7,12,0)", "rgba(5,7,12,0.82)", colors.background]}
        locations={[0, 0.5, 1]}
        style={words ? styles.fade : styles.fadeHigh}
      />
      <View
        style={[
          styles.under,
          { top: words ? 340 : 290, backgroundColor: colors.background },
        ]}
      />
      <View style={[styles.here, dot]}>
        <View style={styles.halo} />
        <View style={styles.dot} />
        <Text style={styles.hereText}>I am here</Text>
      </View>

      <View style={styles.words}>
        {words ? (
          <>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {/* Keeps "on Venus" together when the line breaks. */}
              {words.title.replace(/ on (\w+)$/, " on\u00a0$1")}
            </Text>
            <Text style={[styles.line, { color: colors.mutedForeground }]}>
              {words.line}
            </Text>
          </>
        ) : (
          <>
            <Text style={[styles.title, { color: colors.foreground }]}>
              My age on six planets
            </Text>
            <View style={styles.grid}>
              {WORLDS.map((w) => (
                <View key={w.name} style={styles.cell}>
                  <Text style={[styles.age, { color: colors.foreground }]}>
                    {ageOn(w, birthday, now)}
                  </Text>
                  <Text
                    style={[styles.world, { color: colors.mutedForeground }]}
                  >
                    {w.name}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}
        <View style={styles.foot}>
          <Text style={[styles.brand, { color: colors.foreground }]}>
            Nouri
          </Text>
          <Text style={[styles.credit, { color: colors.mutedForeground }]}>
            Milky Way: {MILKY_WAY_CREDIT}
          </Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { width: CARD_W, height: CARD_H, overflow: "hidden" },
  galaxy: {
    position: "absolute",
    left: LEFT,
    top: TOP,
    width: GALAXY,
    height: GALAXY,
    borderRadius: GALAXY / 2,
  },
  fade: { position: "absolute", left: 0, right: 0, top: 190, height: 150 },
  fadeHigh: { position: "absolute", left: 0, right: 0, top: 140, height: 150 },
  under: { position: "absolute", left: 0, right: 0, bottom: 0 },
  here: { position: "absolute", width: 0, height: 0 },
  halo: {
    position: "absolute",
    left: -9,
    top: -9,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  dot: {
    position: "absolute",
    left: -4,
    top: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
  },
  hereText: {
    position: "absolute",
    left: -50,
    top: -32,
    width: 100,
    textAlign: "center",
    color: "#FFFFFF",
    fontSize: 13,
    lineHeight: 18,
    fontFamily: "Inter_600SemiBold",
    textShadowColor: "rgba(0,0,0,0.9)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 7,
  },
  words: { position: "absolute", left: 28, right: 28, bottom: 24 },
  title: {
    fontSize: 27,
    lineHeight: 34,
    letterSpacing: -0.6,
    fontFamily: "Inter_600SemiBold",
  },
  line: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: "Inter_400Regular",
    marginTop: 8,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", marginTop: 10, rowGap: 10 },
  cell: { width: "33.33%" },
  age: {
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.6,
    fontFamily: "Inter_600SemiBold",
  },
  world: { fontSize: 13, lineHeight: 18, fontFamily: "Inter_400Regular" },
  foot: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginTop: 24,
  },
  brand: { fontSize: 15, lineHeight: 20, fontFamily: "Inter_600SemiBold" },
  credit: { fontSize: 7.5, lineHeight: 11, fontFamily: "Inter_400Regular" },
});
