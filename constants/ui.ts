import type { TextStyle, ViewStyle } from "react-native";

export const calmSpace = {
  radius: {
    small: 14,
    medium: 20,
    large: 28,
    pill: 999,
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 22,
    xl: 30,
  },
  touchTarget: 44,
  motion: {
    quick: 180,
    enter: 520,
    ambient: 3600,
  },
} as const;

export const calmTypography = {
  display: {
    fontFamily: "YsabeauOffice_700Bold",
    fontSize: 36,
    lineHeight: 42,
  } satisfies TextStyle,
  title: {
    fontFamily: "YsabeauOffice_700Bold",
    fontSize: 28,
    lineHeight: 34,
  } satisfies TextStyle,
  cardTitle: {
    fontFamily: "YsabeauOffice_700Bold",
    fontSize: 18,
    lineHeight: 23,
  } satisfies TextStyle,
  body: {
    fontFamily: "YsabeauOffice_500Medium",
    fontSize: 16,
    lineHeight: 25,
  } satisfies TextStyle,
  button: {
    fontFamily: "YsabeauOffice_700Bold",
    fontSize: 16,
    lineHeight: 22,
  } satisfies TextStyle,
  meta: {
    fontFamily: "YsabeauOffice_700Bold",
    fontSize: 12,
    lineHeight: 17,
  } satisfies TextStyle,
} as const;

export const calmSurface = {
  borderRadius: calmSpace.radius.medium,
  borderWidth: 1,
  overflow: "hidden",
} satisfies ViewStyle;

/** The tab bar: compact, and on phones with a home bar tall enough to keep the names clear of it. */
export function tabBarHeight(bottomInset: number): number {
  return bottomInset > 0 ? 76 : 58;
}
