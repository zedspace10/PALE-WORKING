import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  Pressable,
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

/** Where the galaxy is at the moment it is tapped, so the journey can begin from the same picture. */
export interface GalaxyNow {
  /** Middle of the picture, from the top left of this component. */
  x: number;
  y: number;
  /** Side of the picture. */
  size: number;
  /** Which way the dot points, in degrees clockwise from straight up. */
  angle: number;
}

interface Props {
  topPad: number;
  /** Given a way to ask where the galaxy is now, which also holds it still. */
  hold: React.RefObject<((then: (g: GalaxyNow) => void) => void) | null>;
  onPress: () => void;
}

/** The Milky Way, slowly turning, with a white dot for you. Tap it, and the journey begins there. */
export function YouAreHere({ topPad, hold, onPress }: Props) {
  const colors = useColors();
  const { width, height: screen } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const moving = useHomeHeroMotionActive(reduceMotion);
  const turn = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;
  const at = useRef(0);

  // Wide enough that the arms run off both sides, but never so tall that the button is hidden.
  const size = Math.min(width * 1.22, screen * 0.53, 640);
  const height = topPad + size * 0.93;
  const middle = { x: width / 2, y: topPad + size * 0.47 };

  useEffect(() => {
    hold.current = (then) =>
      turn.stopAnimation((value) => {
        at.current = value % 1;
        then({
          ...middle,
          size,
          angle: (START_DEG + at.current * 360) % 360,
        });
      });
  });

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
    spin.start();
    return () => {
      spin.stop();
      turn.removeListener(id);
    };
  }, [moving, turn]);

  useEffect(() => {
    if (!moving) return;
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
  }, [moving, ring]);

  const degrees = (from: number, by: number) =>
    turn.interpolate({
      inputRange: [0, 2],
      outputRange: [`${from}deg`, `${from + by}deg`],
    });

  return (
    <Pressable
      onPress={onPress}
      style={{ height }}
      accessibilityRole="imagebutton"
      accessibilityLabel="The Milky Way from above. A white dot, about halfway out from the middle, marks the Sun. You are here."
      accessibilityHint="Begins your journey"
    >
      <View style={[StyleSheet.absoluteFill, styles.clip]}>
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
          <View
            style={[
              styles.here,
              { left: size / 2, top: size / 2 - SUN_FROM_CENTRE * size },
            ]}
          >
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
      <View pointerEvents="none" style={styles.fade}>
        <LinearGradient
          colors={["rgba(5,7,12,0)", colors.background]}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <Text style={[styles.credit, { color: colors.mutedForeground }]}>
        {`Illustration: ${MILKY_WAY_CREDIT}`}
      </Text>
    </Pressable>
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
    fontSize: 16,
    lineHeight: 21,
    fontFamily: "YsabeauOffice_700Bold",
    textShadowColor: "rgba(0,0,0,0.9)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 110 },
  credit: {
    position: "absolute",
    right: 24,
    left: 24,
    bottom: 0,
    fontSize: 12,
    lineHeight: 16,
    fontFamily: "YsabeauOffice_500Medium",
  },
});
