import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import {
  carriedIn,
  COSMIC_ADDRESS,
  groupedKm,
  moonThatNight,
} from "@/constants/youJourney";
import { useColors } from "@/hooks/useColors";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Two numbers that climb while the page is open: you are never still. */
export function MovingNow() {
  const colors = useColors();
  const opened = useRef(Date.now()).current;
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds((Date.now() - opened) / 1000), 100);
    return () => clearInterval(id);
  }, [opened]);

  const { aroundSunKm, aroundGalaxyKm } = carriedIn(seconds);
  const big = { color: colors.primary, fontFamily: "Inter_600SemiBold" };

  return (
    <View style={styles.section}>
      <Text style={[styles.heading, { color: colors.foreground }]}>
        Since you opened this page
      </Text>
      <View style={styles.counterRow}>
        <Text style={[styles.counter, big]}>{groupedKm(aroundSunKm)} km</Text>
        <Text style={[styles.counterLabel, { color: colors.mutedForeground }]}>
          with Earth around the Sun, at about 30 km a second
        </Text>
      </View>
      <View style={styles.counterRow}>
        <Text style={[styles.counter, big]}>
          {groupedKm(aroundGalaxyKm)} km
        </Text>
        <Text style={[styles.counterLabel, { color: colors.mutedForeground }]}>
          with the Sun around the middle of the Milky Way, at about 230 km a
          second
        </Text>
      </View>
    </View>
  );
}

/** The Moon's lit shape, drawn as seen from the northern half of Earth. */
function MoonShape({
  lit,
  waxing,
  r,
}: {
  lit: number;
  waxing: boolean;
  r: number;
}) {
  const colors = useColors();
  const c = r + 2;
  const rx = r * Math.abs(1 - 2 * lit);
  const crescent = lit < 0.5;
  const top = `${c} ${c - r}`;
  const bottom = `${c} ${c + r}`;
  // The lit half edge, then back along the terminator.
  const edge = waxing
    ? `A${r} ${r} 0 0 1 ${bottom}`
    : `A${r} ${r} 0 0 0 ${bottom}`;
  const sweep = waxing ? (crescent ? 0 : 1) : crescent ? 1 : 0;
  const d = `M${top}${edge}A${rx} ${r} 0 0 ${sweep} ${top}Z`;
  return (
    <Svg width={c * 2} height={c * 2}>
      <Circle cx={c} cy={c} r={r} fill={colors.glassStrong} />
      {lit > 0.01 ? <Path d={d} fill="#E9E4D8" /> : null}
      <Circle
        cx={c}
        cy={c}
        r={r}
        stroke={colors.mutedForeground}
        strokeOpacity={0.3}
        fill="none"
      />
    </Svg>
  );
}

export function BirthMoon({ birthday }: { birthday: Date }) {
  const colors = useColors();
  const moon = moonThatNight(birthday);
  const percent = Math.round(moon.lit * 100);
  return (
    <View style={[styles.section, styles.moonRow]}>
      <MoonShape lit={moon.lit} waxing={moon.waxing} r={30} />
      <View style={styles.moonText}>
        <Text
          style={[
            styles.heading,
            styles.headingTight,
            { color: colors.foreground },
          ]}
        >
          The night you were born
        </Text>
        <Text style={[styles.body, { color: colors.mutedForeground }]}>
          The Moon was {moon.words}
          {percent > 1 && percent < 99 && !moon.words.includes("half")
            ? `, about ${percent}% lit`
            : ""}
          .
        </Text>
      </View>
    </View>
  );
}

/**
 * Where you are, from you outwards, each line fading in as the page reaches it. `show` turns
 * true once it scrolls into view.
 */
export function CosmicAddress({
  name,
  show,
}: {
  name: string | null;
  show: boolean;
}) {
  const colors = useColors();
  const reduceMotion = useReducedMotion();
  const lines = [
    { place: name || "You", note: "Here, right now" },
    ...COSMIC_ADDRESS,
  ];
  const fades = useRef(lines.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (!show) return;
    if (reduceMotion) {
      fades.forEach((v) => v.setValue(1));
      return;
    }
    Animated.stagger(
      260,
      fades.map((v) =>
        Animated.timing(v, {
          toValue: 1,
          duration: 700,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [fades, reduceMotion, show]);

  return (
    <View style={styles.section}>
      <Text style={[styles.heading, { color: colors.foreground }]}>
        Your address
      </Text>
      {lines.map((line, i) => {
        const last = i === lines.length - 1;
        const dot = 5 + i * 1.6;
        return (
          <Animated.View
            key={line.place}
            style={[
              styles.addressRow,
              {
                opacity: fades[i],
                transform: [
                  {
                    translateY: fades[i].interpolate({
                      inputRange: [0, 1],
                      outputRange: [10, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.rail}>
              <View
                style={{
                  width: dot,
                  height: dot,
                  borderRadius: dot / 2,
                  backgroundColor:
                    i === 0 ? colors.primary : colors.mutedForeground,
                  opacity: i === 0 ? 1 : 0.35 + 0.08 * i,
                  marginTop: 6,
                }}
              />
              {!last ? (
                <View
                  style={[
                    styles.railLine,
                    { backgroundColor: colors.luminousBorder },
                  ]}
                />
              ) : null}
            </View>
            <View style={styles.addressText}>
              <Text
                style={[
                  styles.place,
                  { color: i === 0 ? colors.primary : colors.foreground },
                ]}
              >
                {line.place}
              </Text>
              <Text style={[styles.note, { color: colors.mutedForeground }]}>
                {line.note}
              </Text>
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 30 },
  heading: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: -0.2,
    marginBottom: 14,
  },
  headingTight: { marginBottom: 4 },
  body: { fontSize: 16, lineHeight: 24, fontFamily: "Inter_400Regular" },
  counterRow: { marginBottom: 14 },
  counter: {
    fontSize: 28,
    letterSpacing: -0.5,
    fontVariant: ["tabular-nums"],
  },
  counterLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  moonRow: { flexDirection: "row", alignItems: "center", gap: 18 },
  moonText: { flex: 1 },
  addressRow: { flexDirection: "row" },
  rail: { width: 22, alignItems: "center" },
  railLine: { width: 1, flex: 1, marginTop: 4, opacity: 0.6 },
  addressText: { flex: 1, paddingBottom: 16, paddingLeft: 8 },
  place: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  note: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
});
