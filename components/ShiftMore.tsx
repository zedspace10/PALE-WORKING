import { useRouter } from "expo-router";
import React from "react";
import { Animated, StyleSheet, Text } from "react-native";

import { CalmPressable } from "@/components/CalmPressable";
import { calmSpace, calmTypography } from "@/constants/ui";
import { useColors } from "@/hooks/useColors";

interface Props {
  /** 0 at rest, 1 once Earth has set off. These fade with the other words. */
  glide: Animated.Value;
  disabled: boolean;
}

/** The two other ways to go, under Earth. */
export function ShiftMore({ glide, disabled }: Props) {
  const colors = useColors();
  const router = useRouter();
  const opacity = glide.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [1, 0, 0],
  });
  const ways = [
    { label: "Explore the universe", to: "/universe" },
    { label: "Fall into a black hole", to: "/black-hole" },
  ] as const;
  return (
    <Animated.View style={[styles.wrap, { opacity }]}>
      {ways.map(({ label, to }) => (
        <CalmPressable
          key={to}
          onPress={() => router.push(to)}
          disabled={disabled}
          accessibilityRole="button"
          style={[
            styles.way,
            { borderColor: colors.border, backgroundColor: colors.card },
          ]}
        >
          <Text style={[styles.label, { color: colors.foreground }]}>
            {label}
          </Text>
        </CalmPressable>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%", maxWidth: 300, gap: 10, marginTop: 30 },
  way: {
    minHeight: calmSpace.touchTarget + 4,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 26,
    paddingHorizontal: 20,
  },
  label: { ...calmTypography.button },
});
