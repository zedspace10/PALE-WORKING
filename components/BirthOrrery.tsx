import React, { useCallback, useEffect, useRef, useState } from "react";
import * as Haptics from "expo-haptics";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg";

import { getPersonalTravelMetrics } from "@/constants/personalInsights";
import {
  bigKmWords,
  currentLap,
  ordinal,
  withoutAbout,
} from "@/constants/youFacts";
import {
  easeInOut,
  ORRERY_PLANETS,
  type OrreryPlanet,
  planetDirections,
  replaySeconds,
  ringFraction,
} from "@/constants/youJourney";
import { useColors } from "@/hooks/useColors";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const PLANET_COLOUR: Record<OrreryPlanet, string> = {
  mercury: "#B9B1A8",
  venus: "#EBD39F",
  earth: "#8DEBFF",
  mars: "#E58058",
  jupiter: "#DDB78C",
  saturn: "#E9D6A4",
  uranus: "#A3E0E3",
  neptune: "#7895F2",
};

const PLANET_SIZE: Record<OrreryPlanet, number> = {
  mercury: 2.2,
  venus: 3,
  earth: 4.2,
  mars: 2.6,
  jupiter: 5,
  saturn: 4.4,
  uranus: 3.4,
  neptune: 3.4,
};

/** The part of Earth's ring travelled since the last birthday, ending where Earth is now. */
function lapArc(c: number, r: number, lon: number, fraction: number) {
  const from = lon - fraction * Math.PI * 2;
  const x0 = c + r * Math.cos(from);
  const y0 = c - r * Math.sin(from);
  const x1 = c + r * Math.cos(lon);
  const y1 = c - r * Math.sin(lon);
  // Planets go anticlockwise seen from above the Sun's north pole: sweep 0 on screen.
  return `M${x0} ${y0}A${r} ${r} 0 ${fraction > 0.5 ? 1 : 0} 0 ${x1} ${y1}`;
}

function dateWords(ms: number) {
  return new Date(ms).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * The solar system on the day you were born, played forward to today. Earth goes round once for
 * each year lived, the other planets move with it, and a ring of small dots fills in, one for
 * each trip around the Sun. Positions come from the same planet tables as Tonight's Sky.
 */
export function BirthOrrery({ birthday, now }: { birthday: Date; now: Date }) {
  const colors = useColors();
  const reduceMotion = useReducedMotion();
  const { width } = useWindowDimensions();
  const size = Math.min(width - 40, 360);
  const c = size / 2;
  const outer = c - 6;
  const rMax = c - 22;
  const rMin = 24;

  const start = birthday.getTime();
  const end = now.getTime();
  // "born" holds the birthday, "playing" runs the replay, "today" follows the clock.
  const [mode, setMode] = useState<"born" | "playing" | "today">("born");
  const [t, setT] = useState(start);
  const frame = useRef<number | null>(null);

  const stop = () => {
    if (frame.current != null) cancelAnimationFrame(frame.current);
    frame.current = null;
  };

  const play = useCallback(() => {
    if (frame.current != null) cancelAnimationFrame(frame.current);
    frame.current = null;
    if (reduceMotion) {
      setMode("today");
      return;
    }
    const from = birthday.getTime();
    const to = Date.now();
    const years = (to - from) / (365.25 * 86_400_000);
    const duration = replaySeconds(years) * 1000;
    const began = Date.now();
    setT(from);
    setMode("playing");
    const step = () => {
      const x = Math.min(1, (Date.now() - began) / duration);
      setT(from + (to - from) * easeInOut(x));
      if (x < 1) frame.current = requestAnimationFrame(step);
      else {
        frame.current = null;
        setMode("today");
        if (Platform.OS !== "web")
          Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Success,
          ).catch(() => undefined);
      }
    };
    frame.current = requestAnimationFrame(step);
  }, [birthday, reduceMotion]);

  // Play once when the page opens, after a breath.
  useEffect(() => {
    const id = setTimeout(play, 500);
    return () => {
      clearTimeout(id);
      if (frame.current != null) cancelAnimationFrame(frame.current);
    };
  }, [play]);

  const showBirthDay = () => {
    stop();
    setMode("born");
  };

  const shown = mode === "born" ? start : mode === "today" ? end : t;
  const at = new Date(shown);
  const dirs = planetDirections(shown);
  const totalTrips = getPersonalTravelMetrics(
    birthday,
    now,
  ).completedSolarOrbits;
  const sofar = getPersonalTravelMetrics(birthday, at);
  const tripsSoFar = sofar.completedSolarOrbits;
  const kmSoFar = sofar.approximateOrbitDistanceKm;
  const dots = totalTrips + 1;
  const lap = currentLap(birthday, now);
  const thisLap = currentLap(birthday, at);

  let caption: string;
  if (mode === "born") caption = "The planets on the day you were born.";
  else if (mode === "today")
    caption = `Today. ${lap.daysIn} ${lap.daysIn === 1 ? "day" : "days"} into your ${ordinal(lap.number)} trip around the Sun.`;
  else
    caption = `${tripsSoFar} ${tripsSoFar === 1 ? "trip" : "trips"} around the Sun, ${kmSoFar >= 1e9 ? withoutAbout(bigKmWords(kmSoFar)) : `${Math.round(kmSoFar / 1e6)} million`} km.`;

  const ringR = (id: OrreryPlanet) => rMin + (rMax - rMin) * ringFraction(id);

  return (
    <View style={styles.wrap}>
      <Text style={[styles.date, { color: colors.foreground }]}>
        {dateWords(shown)}
      </Text>
      <Svg
        width={size}
        height={size}
        accessibilityLabel={`The planets around the Sun on ${dateWords(shown)}`}
      >
        {/* One small dot for each trip around the Sun, lit as Earth completes it. */}
        {Array.from({ length: dots }, (_, i) => {
          const a = (i / dots) * Math.PI * 2 - Math.PI / 2;
          const lit = i < tripsSoFar || (mode === "today" && i === dots - 1);
          return (
            <Circle
              key={`trip-${i}`}
              cx={c + outer * Math.cos(a)}
              cy={c + outer * Math.sin(a)}
              r={dots > 70 ? 1.3 : 1.7}
              fill={lit ? colors.primary : colors.mutedForeground}
              opacity={lit ? (i === dots - 1 ? 1 : 0.85) : 0.18}
            />
          );
        })}

        {ORRERY_PLANETS.map((id) => (
          <Circle
            key={`ring-${id}`}
            cx={c}
            cy={c}
            r={ringR(id)}
            stroke={id === "earth" ? colors.primary : colors.mutedForeground}
            strokeOpacity={id === "earth" ? 0.4 : 0.16}
            strokeWidth={id === "earth" ? 1 : 0.8}
            fill="none"
          />
        ))}

        {thisLap.fraction > 0.004 && mode !== "born" ? (
          <Path
            d={lapArc(c, ringR("earth"), dirs.earth, thisLap.fraction)}
            stroke={colors.primary}
            strokeOpacity={0.85}
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
          />
        ) : null}

        <Circle cx={c} cy={c} r={13} fill="#F5D58A" opacity={0.12} />
        <Circle cx={c} cy={c} r={6.5} fill="#F5D58A" />

        {ORRERY_PLANETS.map((id) => {
          const r = ringR(id);
          const x = c + r * Math.cos(dirs[id]);
          const y = c - r * Math.sin(dirs[id]);
          return (
            <React.Fragment key={id}>
              {id === "earth" ? (
                <Circle
                  cx={x}
                  cy={y}
                  r={10}
                  fill={colors.primary}
                  opacity={0.18}
                />
              ) : null}
              <Circle
                cx={x}
                cy={y}
                r={PLANET_SIZE[id]}
                fill={PLANET_COLOUR[id]}
              />
              {id === "earth" ? (
                <SvgText
                  x={x + 9}
                  y={y - 8}
                  fill={colors.primary}
                  fontSize={11}
                  fontFamily="Inter_500Medium"
                >
                  Earth
                </SvgText>
              ) : null}
            </React.Fragment>
          );
        })}
      </Svg>

      <Text style={[styles.caption, { color: colors.foreground }]}>
        {caption}
      </Text>
      <Text style={[styles.small, { color: colors.mutedForeground }]}>
        Each dot around the edge is one trip around the Sun. The planets are
        where they really were; the distances between the rings are squeezed to
        fit.
      </Text>

      <View style={styles.controls}>
        <TouchableOpacity
          onPress={play}
          disabled={mode === "playing"}
          accessibilityRole="button"
          style={styles.control}
        >
          <Text
            style={[
              styles.controlText,
              {
                color:
                  mode === "playing" ? colors.mutedForeground : colors.primary,
              },
            ]}
          >
            {mode === "born" ? "Play to today" : "Play again"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={showBirthDay}
          accessibilityRole="button"
          style={styles.control}
        >
          <Text style={[styles.controlText, { color: colors.mutedForeground }]}>
            The day you were born
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", marginTop: 6, marginBottom: 26 },
  date: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.3,
    marginBottom: 4,
    fontVariant: ["tabular-nums"],
  },
  caption: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    marginTop: 6,
    minHeight: 48,
  },
  small: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 2,
    paddingHorizontal: 8,
  },
  controls: { flexDirection: "row", gap: 24, marginTop: 10 },
  control: { paddingVertical: 8 },
  controlText: { fontSize: 13, fontFamily: "Inter_500Medium" },
});
