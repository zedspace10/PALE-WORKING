import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

import { useColors } from "@/hooks/useColors";

interface Props {
  label: string;
  /** A quieter line under it. */
  detail?: string;
  onPress: () => void;
  /** For a row that opens in place: whether it is open. */
  open?: boolean;
}

/** One line on the You tab that opens something. */
export function YouRow({ label, detail, onPress, open }: Props) {
  const colors = useColors();
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={open === undefined ? undefined : { expanded: open }}
      style={styles.row}
    >
      <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
      {detail ? (
        <Text style={[styles.detail, { color: colors.mutedForeground }]}>
          {detail}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 50, justifyContent: "center", paddingVertical: 8 },
  detail: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: "YsabeauOffice_500Medium",
  },
  label: {
    fontSize: 20,
    lineHeight: 28,
    fontFamily: "YsabeauOffice_500Medium",
  },
});
