import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { MILKY_WAY_CREDIT } from "@/constants/pictureCredits";
import { SUN_FROM_CENTRE } from "@/constants/youFacts";
import { useColors } from "@/hooks/useColors";
import { useHomeHeroMotionActive } from "@/hooks/useHomeHeroMotionActive";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// One slow turn, clockwise, which is the way the Milky Way turns seen from this side.
const TURN_MS = 300_000;
// Where the turn begins, so the dot opens on the right, clear of the title.
const START_DEG = 62;

/** The Milky Way, slowly turning, with a white dot where the Sun and everyone you know are. */
export function YouAreHere({ topPad }: { topPad: number }) {
  const colors = useColors();
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const moving = useHomeHeroMotionActive(reduceMotion);
  const turn = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;
  const at = useRef(0);

  // Wide enough that the arms run off both sides, but never enormous on an iPad.
  const size = Math.min(width * 1.22, 640);
  const height = topPad + size * 0.9;

  useEffect(() => {
    if (!moving) return;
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
    const pulse = Animated.loop(
      Animated.timing(ring, {
        toValue: 1,
        duration: 3200,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    );
    spin.start();
    pulse.start();
    return () => {
      spin.stop();
      pulse.stop();
      turn.removeListener(id);
    };
  }, [moving, turn, ring]);

  const degrees = (from: number, by: number) =>
    turn.interpolate({
      inputRange: [0, 2],
      outputRange: [`${from}deg`, `${from + by}deg`],
    });
  const r = SUN_FROM_CENTRE * size;

  return (
    <View style={{ height }}>
      <View
        style={[StyleSheet.absoluteFill, styles.clip]}
        accessible
        accessibilityRole="image"
        accessibilityLabel="An illustration of the Milky Way from above. A white dot, about halfway out from the middle, marks the Sun. You are here."
      >
        <Animated.View
          style={{
            position: "absolute",
            left: (width - size) / 2,
            top: topPad + size * 0.46 - size / 2,
            width: size,
            height: size,
            transform: [{ rotate: degrees(START_DEG, 720) }],
          }}
        >
          <Image
            source={require("@/assets/images/milky-way.jpg")}
            style={{ width: size, height: size, borderRadius: size / 2 }}
          />
          <View style={[styles.here, { left: size / 2, top: size / 2 - r }]}>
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
            <View style={styles.halo} />
            <View style={styles.dot} />
            {/* Turned back the other way, so the words always read level. */}
            <Animated.View
              style={[
                styles.labelTurn,
                { transform: [{ rotate: degrees(-START_DEG, -720) }] },
              ]}
            >
              <Text style={styles.label}>You are here</Text>
            </Animated.View>
          </View>
        </Animated.View>
      </View>
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(5,7,12,0)", colors.background]}
        style={styles.fade}
      />
      <Text style={[styles.credit, { color: colors.mutedForeground }]}>
        {`Illustration: ${MILKY_WAY_CREDIT}`}
      </Text>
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
  label: {
    color: "#FFFFFF",
    fontSize: 15,
    lineHeight: 20,
    fontFamily: "Inter_600SemiBold",
    textShadowColor: "rgba(0,0,0,0.9)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 110 },
  credit: {
    position: "absolute",
    right: 28,
    left: 28,
    bottom: 0,
    fontSize: 11,
    lineHeight: 15,
    fontFamily: "Inter_400Regular",
  },
});
