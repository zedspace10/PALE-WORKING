import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import Svg, {
  Circle,
  Defs,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";

import { EarthGlobe } from "@/components/EarthGlobe";
import { MILKY_WAY_CREDIT } from "@/constants/pictureCredits";
import { SUN_FROM_CENTRE, YOU_STOPS, type YouStop } from "@/constants/youFacts";
import { zoomInto, type Point, type ZoomInto } from "@/constants/zoomInto";
import { useColors } from "@/hooks/useColors";
import { useHomeHeroMotionActive } from "@/hooks/useHomeHeroMotionActive";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// One slow turn, clockwise, which is the way the Milky Way turns seen from this side.
const TURN_MS = 300_000;
// Where the turn begins, so the dot opens on the right, clear of the title.
const START_DEG = 62;
/** How long it takes to fall from one stop to the next. */
const FALL_MS = 2600;

const CREDITS = [
  `Illustration: ${MILKY_WAY_CREDIT}`,
  "Illustration, not to scale",
  "Illustration. Planet maps: Solar System Scope, CC BY 4.0",
] as const;

interface Props {
  topPad: number;
  stop: YouStop;
  onStop: (stop: YouStop) => void;
  /** 0 to 1, how far round the Sun Earth is, anticlockwise from the top, as seen from above the north. */
  orbit: number;
  /** True when `orbit` is counted from their birthday, so the part travelled is theirs to see. */
  lap: boolean;
}

/** The Milky Way, slowly turning, with a white dot for you. Tap, and fall into it: the Sun, then Earth. */
export function YouAreHere({ topPad, stop, onStop, orbit, lap }: Props) {
  const colors = useColors();
  const { width, height: screen } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const moving = useHomeHeroMotionActive(reduceMotion);
  const turn = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;
  /** 0 at the Milky Way, 1 at the Sun, 2 at Earth. */
  const fall = useRef(new Animated.Value(stop)).current;
  const at = useRef(0);
  const [resting, setResting] = useState(true);

  // As wide as the screen where there is room, and never so tall that the number below is hidden.
  const size = Math.min(width * 1.22, screen * 0.47, 640);
  const height = topPad + size * 0.9;
  const middle: Point = { x: width / 2, y: topPad + size * 0.46 };
  const heroCentre: Point = { x: width / 2, y: height / 2 };

  const sunAt = (turned: number): Point => {
    const a = ((START_DEG + turned * 360) * Math.PI) / 180;
    const r = SUN_FROM_CENTRE * size;
    return { x: middle.x + r * Math.sin(a), y: middle.y - r * Math.cos(a) };
  };
  const [turned, setTurned] = useState(0);

  // The galaxy turns only while it is what they are looking at.
  const spinning = moving && stop === 0 && resting;
  useEffect(() => {
    if (!spinning) return;
    const id = turn.addListener(({ value }) => {
      at.current = value % 1;
    });
    turn.setValue(at.current);
    const spin = Animated.loop(
      Animated.timing(turn, {
        toValue: at.current + 1,
        duration: TURN_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    spin.start();
    return () => {
      spin.stop();
      turn.removeListener(id);
    };
  }, [spinning, turn]);

  useEffect(() => {
    if (!moving || stop === 2) return;
    ring.setValue(0);
    const pulse = Animated.loop(
      Animated.timing(ring, {
        toValue: 1,
        duration: 3200,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    );
    pulse.start();
    return () => pulse.stop();
  }, [moving, stop, ring]);

  const here = useRef<number>(stop);
  useEffect(() => {
    if (here.current === stop) return;
    const steps = Math.abs(stop - here.current);
    here.current = stop;
    if (reduceMotion) {
      fall.setValue(stop);
      setResting(true);
      return;
    }
    const go = Animated.timing(fall, {
      toValue: stop,
      duration: steps === 1 ? FALL_MS : FALL_MS * 1.5,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    });
    go.start(({ finished }) => {
      if (finished) setResting(true);
    });
  }, [stop, reduceMotion, fall]);

  const goTo = (next: YouStop) => {
    if (next === stop) return;
    // Hold the galaxy still first, so the fall goes exactly where the dot is.
    turn.stopAnimation((value) => {
      at.current = value % 1;
      setTurned(at.current);
      setResting(false);
      onStop(next);
    });
  };

  const degrees = (from: number, by: number) =>
    turn.interpolate({
      inputRange: [0, 2],
      outputRange: [`${from}deg`, `${from + by}deg`],
    });
  const over = (input: number[], output: number[]) =>
    fall.interpolate({
      inputRange: input,
      outputRange: output,
      extrapolate: "clamp",
    });
  const falling = (z: ZoomInto) => ({
    transform: [
      { translateX: over(z.input, z.x) },
      { translateY: over(z.input, z.y) },
      { scale: over(z.input, z.scale) },
    ],
  });

  const r = SUN_FROM_CENTRE * size;
  const intoSun = zoomInto(0, 1, sunAt(turned), middle, heroCentre, 20);

  const orbitSize = Math.min(width * 0.84, size * 0.84, 420);
  const orbitR = orbitSize / 2 - 12;
  const earthSize = Math.min(width * 0.7, size * 0.7);
  const angle = orbit * Math.PI * 2;
  const earth: Point = {
    x: orbitSize / 2 - orbitR * Math.sin(angle),
    y: orbitSize / 2 - orbitR * Math.cos(angle),
  };
  const corner: Point = {
    x: middle.x - orbitSize / 2,
    y: middle.y - orbitSize / 2,
  };
  const earthInHero: Point = { x: corner.x + earth.x, y: corner.y + earth.y };
  const intoEarth = zoomInto(1, 2, earthInHero, middle, heroCentre, 26);
  // The label sits just inside the orbit, between Earth and the Sun, so the line never crosses it.
  const inward = 24 + 40 * Math.abs(Math.sin(angle));
  const labelAt: Point = {
    x: Math.sin(angle) * inward,
    y: Math.cos(angle) * inward,
  };
  // Around a birthday the two labels would meet, and "You are here" matters more.
  const showBirthday = lap && orbit > 0.1 && orbit < 0.9;

  const pulse = (
    <Animated.View
      style={[
        styles.ring,
        {
          opacity: ring.interpolate({
            inputRange: [0, 0.15, 1],
            outputRange: [0, 0.7, 0],
          }),
          transform: [
            {
              scale: ring.interpolate({
                inputRange: [0, 1],
                outputRange: [0.4, 3.4],
              }),
            },
          ],
        },
      ]}
    />
  );

  return (
    <View>
      <Pressable
        onPress={() => goTo(((stop + 1) % 3) as YouStop)}
        style={{ height }}
        accessibilityRole="imagebutton"
        accessibilityLabel={
          [
            "The Milky Way from above. A white dot, about halfway out from the middle, marks the Sun. You are here.",
            "Earth's path around the Sun, with a white dot where Earth is now. You are here.",
            "Earth. You are here.",
          ][stop]
        }
        accessibilityHint={
          stop === 2
            ? "Goes back out to the Milky Way"
            : `Falls in to ${stop === 0 ? "the Sun" : "Earth"}`
        }
      >
        <View style={[StyleSheet.absoluteFill, styles.clip]}>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { opacity: over([0, 0.52, 0.86], [1, 1, 0]) },
              falling(intoSun),
            ]}
          >
            <Animated.View
              style={{
                position: "absolute",
                left: middle.x - size / 2,
                top: middle.y - size / 2,
                width: size,
                height: size,
                transform: [{ rotate: degrees(START_DEG, 720) }],
              }}
            >
              <Image
                source={require("@/assets/images/milky-way.jpg")}
                style={{ width: size, height: size, borderRadius: size / 2 }}
              />
              <Animated.View
                style={[
                  styles.here,
                  { left: size / 2, top: size / 2 - r },
                  {
                    transform: [{ scale: over(intoSun.input, intoSun.same) }],
                  },
                ]}
              >
                {pulse}
                <View style={styles.halo} />
                <View style={styles.dot} />
                {/* Turned back the other way, so the words always read level. */}
                <Animated.View
                  style={[
                    styles.labelTurn,
                    {
                      opacity: over([0, 0.18], [1, 0]),
                      transform: [{ rotate: degrees(-START_DEG, -720) }],
                    },
                  ]}
                >
                  <Text style={styles.label}>You are here</Text>
                </Animated.View>
              </Animated.View>
            </Animated.View>
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { opacity: over([0.5, 0.8, 1.3, 1.62], [0, 1, 1, 0]) },
              falling(intoEarth),
            ]}
          >
            <Animated.View
              style={{
                position: "absolute",
                left: corner.x,
                top: corner.y,
                width: orbitSize,
                height: orbitSize,
                transform: [
                  { translateX: over(intoSun.input, intoSun.awayX) },
                  { translateY: over(intoSun.input, intoSun.awayY) },
                  { scale: over([0.5, 0.75, 1], [0.04, 0.32, 1]) },
                ],
              }}
            >
              <Svg width={orbitSize} height={orbitSize}>
                <Defs>
                  <RadialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                    <Stop offset="0" stopColor="#FFF6DF" stopOpacity="1" />
                    <Stop offset="0.12" stopColor="#FFE9B8" stopOpacity="0.7" />
                    <Stop offset="0.4" stopColor="#FFC765" stopOpacity="0.16" />
                    <Stop offset="1" stopColor="#FFB84D" stopOpacity="0" />
                  </RadialGradient>
                </Defs>
                <Circle
                  cx={orbitSize / 2}
                  cy={orbitSize / 2}
                  r={orbitR * 0.72}
                  fill="url(#sunGlow)"
                />
                <Circle
                  cx={orbitSize / 2}
                  cy={orbitSize / 2}
                  r={11}
                  fill="#FFFDF6"
                />
                <Circle
                  cx={orbitSize / 2}
                  cy={orbitSize / 2}
                  r={orbitR}
                  stroke={colors.mutedForeground}
                  strokeOpacity={0.4}
                  strokeWidth={1}
                  fill="none"
                />
                {lap && orbit > 0.003 ? (
                  <Path
                    d={`M${orbitSize / 2} ${orbitSize / 2 - orbitR}A${orbitR} ${orbitR} 0 ${orbit > 0.5 ? 1 : 0} 0 ${earth.x} ${earth.y}`}
                    stroke={colors.primary}
                    strokeWidth={2.5}
                    fill="none"
                  />
                ) : null}
              </Svg>
              {showBirthday ? (
                <Animated.View
                  style={[
                    styles.birthday,
                    {
                      left: orbitSize / 2 - 80,
                      top: orbitSize / 2 - orbitR + 12,
                      opacity: over([0.85, 1, 1.18], [0, 1, 0]),
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.birthdayText,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    Your birthday
                  </Text>
                </Animated.View>
              ) : null}
              <Animated.View
                style={[
                  styles.here,
                  { left: earth.x, top: earth.y },
                  {
                    transform: [
                      { scale: over(intoEarth.input, intoEarth.same) },
                    ],
                  },
                ]}
              >
                {pulse}
                <View style={styles.halo} />
                <View style={styles.dot} />
                <Animated.View
                  style={[
                    styles.sideLabel,
                    { left: labelAt.x - 60, top: labelAt.y - 10 },
                    { opacity: over([0.85, 1, 1.18], [0, 1, 0]) },
                  ]}
                >
                  <Text style={styles.label}>You are here</Text>
                </Animated.View>
              </Animated.View>
            </Animated.View>
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: middle.x - earthSize / 2,
              top: middle.y - earthSize / 2,
              opacity: over([1.28, 1.42], [0, 1]),
              transform: [
                { translateX: over(intoEarth.input, intoEarth.awayX) },
                { translateY: over(intoEarth.input, intoEarth.awayY) },
                {
                  scale: over(
                    [1.28, 1.45, 1.6, 1.75, 1.88, 2],
                    [0.035, 0.07, 0.17, 0.4, 0.72, 1],
                  ),
                },
              ],
            }}
          >
            <EarthGlobe diameter={earthSize} />
          </Animated.View>
        </View>
        <Animated.View
          pointerEvents="none"
          style={[styles.fade, { opacity: over([0.86, 0.97], [1, 0]) }]}
        >
          <LinearGradient
            colors={["rgba(5,7,12,0)", colors.background]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <Text style={[styles.credit, { color: colors.mutedForeground }]}>
          {CREDITS[stop]}
        </Text>
      </Pressable>

      <View
        style={[
          styles.stops,
          { borderColor: colors.border, backgroundColor: colors.card },
        ]}
        accessibilityRole="tablist"
      >
        {YOU_STOPS.map((name, i) => {
          const chosen = i === stop;
          return (
            <TouchableOpacity
              key={name}
              onPress={() => goTo(i as YouStop)}
              accessibilityRole="tab"
              accessibilityState={{ selected: chosen }}
              style={[
                styles.stop,
                chosen ? { backgroundColor: colors.glassStrong } : null,
              ]}
            >
              <Text
                style={[
                  styles.stopText,
                  {
                    color: chosen ? colors.foreground : colors.mutedForeground,
                  },
                ]}
              >
                {name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: "hidden" },
  here: { position: "absolute", width: 0, height: 0 },
  ring: {
    position: "absolute",
    left: -10,
    top: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },
  halo: {
    position: "absolute",
    left: -11,
    top: -11,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  dot: {
    position: "absolute",
    left: -5,
    top: -5,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#FFFFFF",
  },
  labelTurn: {
    position: "absolute",
    left: -60,
    top: -42,
    width: 120,
    height: 84,
    alignItems: "center",
  },
  sideLabel: { position: "absolute", width: 120, alignItems: "center" },
  label: {
    color: "#FFFFFF",
    fontSize: 16,
    lineHeight: 21,
    fontFamily: "Jost_600SemiBold",
    textShadowColor: "rgba(0,0,0,0.9)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  birthday: { position: "absolute", width: 160, alignItems: "center" },
  birthdayText: { fontSize: 14, lineHeight: 19, fontFamily: "Jost_500Medium" },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 110 },
  credit: {
    position: "absolute",
    right: 24,
    left: 24,
    bottom: 0,
    fontSize: 12,
    lineHeight: 16,
    fontFamily: "Jost_400Regular",
  },
  stops: {
    flexDirection: "row",
    padding: 4,
    borderWidth: 1,
    borderRadius: 26,
    marginHorizontal: 24,
    marginTop: 8,
  },
  stop: {
    flex: 1,
    borderRadius: 22,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  stopText: { fontSize: 16, fontFamily: "Jost_500Medium" },
});
