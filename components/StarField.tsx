import React, { useRef, useEffect } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";

import { useReducedMotion } from "@/hooks/useReducedMotion";

const { width: W, height: H } = Dimensions.get("window");

interface Star {
  id: number;
  layer: number;
  x: number;
  y: number;
  size: number;
  baseOpacity: number;
}

const generateStars = (count: number): Star[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i,
    layer: i % 3,
    x: Math.random() * W,
    y: Math.random() * H,
    // Mostly small, crisp points, a few brighter ones, so the sky reads clearly without crowding.
    size: (() => {
      const r = Math.random();
      if (r < 0.06) return 2.2 + Math.random() * 0.6;
      if (r < 0.3) return 1.4 + Math.random() * 0.6;
      return 0.8 + Math.random() * 0.6;
    })(),
    baseOpacity: Math.random() * 0.45 + 0.5,
  }));

// Stars twinkle a handful at a time rather than each on its own. It looks the same, and the phone moves
// nine things every frame instead of ninety.
const LAYERS = 3;
const GROUPS = 3;

interface StarFieldProps {
  count?: number;
  containerOpacity?: number;
  drift?: number;
  /** Holds every star still, for when something else is covering them. */
  paused?: boolean;
}

export function StarField({
  count = 100,
  containerOpacity = 1,
  drift = 0,
  paused = false,
}: StarFieldProps) {
  const reduceMotion = useReducedMotion();
  const starsRef = useRef<Star[]>(generateStars(count));
  const twinkleAnims = useRef(
    Array.from({ length: LAYERS * GROUPS }, () => new Animated.Value(1)),
  ).current;
  const layerAnims = useRef([
    new Animated.Value(0.5),
    new Animated.Value(0.5),
    new Animated.Value(0.5),
  ]).current;

  useEffect(() => {
    if (reduceMotion) {
      twinkleAnims.forEach((animation) => animation.setValue(1));
      return;
    }
    if (paused) return;

    const animations = twinkleAnims.map((anim) => {
      const duration = 2500 + Math.random() * 4000;
      return Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 0.2,
            duration: duration / 2,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 1,
            duration: duration / 2,
            useNativeDriver: true,
          }),
        ]),
      );
    });
    animations.forEach((a) => a.start());
    return () => animations.forEach((a) => a.stop());
  }, [paused, reduceMotion, twinkleAnims]);

  useEffect(() => {
    if (paused) return;
    if (reduceMotion || drift === 0) {
      layerAnims.forEach((animation) => animation.setValue(0.5));
      return;
    }

    // Carries on from wherever they are, so the stars never jump.

    const loops = layerAnims.map((animation, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(animation, {
            toValue: 1,
            duration: 9_000 + index * 2_400,
            useNativeDriver: true,
          }),
          Animated.timing(animation, {
            toValue: 0,
            duration: 9_000 + index * 2_400,
            useNativeDriver: true,
          }),
        ]),
      ),
    );

    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [drift, layerAnims, paused, reduceMotion]);

  return (
    <View
      style={[StyleSheet.absoluteFill, { opacity: containerOpacity }]}
      pointerEvents="none"
    >
      {layerAnims.map((motion, layer) => (
        <Animated.View
          key={layer}
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [
                {
                  translateX: motion.interpolate({
                    inputRange: [0, 1],
                    outputRange: [
                      -drift * (0.55 + layer * 0.2),
                      drift * (0.55 + layer * 0.2),
                    ],
                  }),
                },
                {
                  translateY: motion.interpolate({
                    inputRange: [0, 1],
                    outputRange: [
                      drift * (0.38 + layer * 0.14),
                      -drift * (0.38 + layer * 0.14),
                    ],
                  }),
                },
              ],
            },
          ]}
        >
          {Array.from({ length: GROUPS }, (_, group) => (
            <Animated.View
              key={group}
              style={[
                StyleSheet.absoluteFill,
                {
                  opacity: twinkleAnims[layer * GROUPS + group].interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.55, 1],
                  }),
                },
              ]}
            >
              {starsRef.current.map((star) =>
                star.layer === layer &&
                Math.floor(star.id / LAYERS) % GROUPS === group ? (
                  <View
                    key={star.id}
                    style={{
                      position: "absolute",
                      left: star.x,
                      top: star.y,
                      width: star.size,
                      height: star.size,
                      borderRadius: star.size / 2,
                      backgroundColor: "#FFFFFF",
                      opacity: star.baseOpacity,
                    }}
                  />
                ) : null,
              )}
            </Animated.View>
          ))}
        </Animated.View>
      ))}
    </View>
  );
}
