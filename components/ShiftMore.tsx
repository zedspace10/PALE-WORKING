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

/** The other way to go, under Earth. The black hole is left to be found inside it. */
export function ShiftMore({ glide, disabled }: Props) {
  const colors = useColors();
  const router = useRouter();
  const opacity = glide.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [1, 0, 0],
  });
  return (
    <Animated.View style={[styles.wrap, { opacity }]}>
      <CalmPressable
        onPress={() => router.push("/universe")}
        disabled={disabled}
        accessibilityRole="button"
        style={[
          styles.way,
          { borderColor: colors.luminousBorder, backgroundColor: colors.card },
        ]}
      >
        <Text style={[styles.label, { color: colors.foreground }]}>
          Explore it yourself in 3D
        </Text>
      </CalmPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%", maxWidth: 300, marginTop: 34 },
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
