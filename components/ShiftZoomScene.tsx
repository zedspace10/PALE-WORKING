import React, { useEffect, useMemo, useRef } from "react";
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from "react-native";

import { EarthGlobe } from "@/components/EarthGlobe";
import {
  shiftFrame,
  shiftZoomSamples,
  SHIFT_LAYER_COUNT,
} from "@/constants/shiftZoom";

export const EARTH_SPHERE_FRACTION = 0.36;

// Made by scripts/art/shift.py. Where each one holds the picture before it is in CHILD_OFFSETS.
const SOLAR_SYSTEM = require("@/assets/images/shift/solar-system.png");
const MILKY_WAY = require("@/assets/images/shift/milky-way.png");
const LOCAL_GROUP = require("@/assets/images/shift/local-group.png");
const UNIVERSE = require("@/assets/images/shift/universe.png");

function Picture({
  source,
  size,
}: {
  source: ImageSourcePropType;
  size: number;
}) {
  return (
    <Image
      source={source}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessible={false}
    />
  );
}

/** A name under a galaxy, placed as a share of the picture. */
function GalaxyName({
  name,
  x,
  y,
  size,
}: {
  name: string;
  x: number;
  y: number;
  size: number;
}) {
  return (
    <Text
      style={[
        styles.galaxyName,
        { left: x * size - 60, top: y * size, fontSize: 12 },
      ]}
    >
      {name}
    </Text>
  );
}

interface Props {
  zoom: Animated.Value;
  /** Side of the square the pictures are drawn in. */
  size: number;
  /** Centre of the scene within its parent. */
  centerX: number;
  centerY: number;
  ambientMotion: boolean;
  /** A gentle pulse on the "you are here" ring, for the closing line. */
  pulse?: boolean;
  testID?: string;
}

export function ShiftZoomScene({
  zoom,
  size,
  centerX,
  centerY,
  ambientMotion,
  pulse = false,
  testID,
}: Props) {
  const samples = useMemo(() => shiftZoomSamples(), []);
  const frames = useMemo(
    () => samples.map((z) => shiftFrame(z, size)),
    [samples, size],
  );

  const layerStyles = useMemo(
    () =>
      Array.from({ length: SHIFT_LAYER_COUNT }, (_, i) => {
        const pick = (f: (frame: (typeof frames)[number]) => number) =>
          zoom.interpolate({
            inputRange: samples,
            outputRange: frames.map(f),
            extrapolate: "clamp",
          });
        return {
          opacity: pick((f) => f.layers[i].opacity),
          transform: [
            { translateX: pick((f) => f.layers[i].x) },
            { translateY: pick((f) => f.layers[i].y) },
            { scale: pick((f) => f.layers[i].scale) },
          ],
        };
      }),
    [frames, samples, zoom],
  );

  const marker = useMemo(() => {
    const pick = (f: (frame: (typeof frames)[number], z: number) => number) =>
      zoom.interpolate({
        inputRange: samples,
        outputRange: frames.map((frame, k) => f(frame, samples[k])),
        extrapolate: "clamp",
      });
    return {
      ring: {
        opacity: pick((_, z) => Math.min(1, Math.max(0, (z - 0.55) / 0.4))),
        transform: [
          { translateX: pick((f) => f.you.x) },
          { translateY: pick((f) => f.you.y) },
        ],
      },
      label: pick((_, z) => Math.min(1, Math.max(0, (z - 1.4) / 0.4))),
    };
  }, [frames, samples, zoom]);

  const pulseValue = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    pulseValue.stopAnimation();
    pulseValue.setValue(0);
    if (!pulse || !ambientMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseValue, {
          toValue: 1,
          duration: 1600,
          useNativeDriver: true,
        }),
        Animated.timing(pulseValue, {
          toValue: 0,
          duration: 1600,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [ambientMotion, pulse, pulseValue]);

  const box = {
    left: centerX - size / 2,
    top: centerY - size / 2,
    width: size,
    height: size,
  };

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} testID={testID}>
      {/* Largest first, so each smaller picture sits on top of the one it lives in */}
      <Animated.View style={[styles.layer, box, layerStyles[4]]}>
        <Picture source={UNIVERSE} size={size} />
      </Animated.View>
      <Animated.View style={[styles.layer, box, layerStyles[3]]}>
        <Picture source={LOCAL_GROUP} size={size} />
        <GalaxyName name="Andromeda" x={0.7} y={0.205} size={size} />
        <GalaxyName name="Triangulum" x={0.79} y={0.575} size={size} />
      </Animated.View>
      <Animated.View style={[styles.layer, box, layerStyles[2]]}>
        <Picture source={MILKY_WAY} size={size} />
      </Animated.View>
      <Animated.View style={[styles.layer, box, layerStyles[1]]}>
        <Picture source={SOLAR_SYSTEM} size={size} />
      </Animated.View>
      <Animated.View
        style={[styles.layer, styles.centred, box, layerStyles[0]]}
      >
        <EarthGlobe diameter={size * EARTH_SPHERE_FRACTION} />
      </Animated.View>

      {/* You are here: a ring that follows Earth once it is too small to see */}
      <Animated.View
        style={[
          styles.marker,
          { left: centerX - 60, top: centerY - 9 },
          marker.ring,
        ]}
      >
        <Animated.View
          style={[
            styles.ring,
            {
              transform: [
                {
                  scale: pulseValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.35],
                  }),
                },
              ],
              opacity: pulseValue.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0.55],
              }),
            },
          ]}
        />
        <Animated.View style={{ opacity: marker.label }}>
          <Text style={styles.markerLabel}>You are here</Text>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: "absolute" },
  centred: { alignItems: "center", justifyContent: "center" },
  marker: {
    position: "absolute",
    width: 120,
    alignItems: "center",
  },
  galaxyName: {
    position: "absolute",
    width: 120,
    textAlign: "center",
    color: "rgba(220,230,245,0.65)",
    fontFamily: "Jost_400Regular",
  },
  ring: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  markerLabel: {
    color: "#FFFFFF",
    textShadowColor: "rgba(3,5,12,0.95)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
    fontSize: 12,
    fontFamily: "Jost_500Medium",
    marginTop: 6,
  },
});
