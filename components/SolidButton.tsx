import React from "react";
import {
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { CalmPressable } from "@/components/CalmPressable";
import { useColors } from "@/hooks/useColors";

interface Props extends Omit<PressableProps, "children" | "style"> {
  label: string;
  wrapperStyle?: StyleProp<ViewStyle>;
}

/** The one thing to do on a screen: plain, pale and as wide as its words. */
export function SolidButton({ label, wrapperStyle, disabled, ...rest }: Props) {
  const colors = useColors();
  return (
    <CalmPressable
      {...rest}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      wrapperStyle={[styles.wrap, wrapperStyle]}
      style={[
        styles.button,
        { backgroundColor: colors.foreground, opacity: disabled ? 0.35 : 1 },
      ]}
    >
      <Text style={[styles.label, { color: colors.background }]}>{label}</Text>
    </CalmPressable>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: "flex-start" },
  button: {
    minHeight: 48,
    borderRadius: 10,
    justifyContent: "center",
    paddingHorizontal: 22,
  },
  label: {
    fontSize: 17,
    lineHeight: 23,
    fontFamily: "YsabeauOffice_600SemiBold",
  },
});
