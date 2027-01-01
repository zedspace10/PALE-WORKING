import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

import { useColors } from "@/hooks/useColors";

interface Props {
  label: string;
  onPress: () => void;
  /** For a row that opens in place: whether it is open. */
  open?: boolean;
}

/** One line on the You tab that opens something. */
export function YouRow({ label, onPress, open }: Props) {
  const colors = useColors();
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={open === undefined ? undefined : { expanded: open }}
      style={[styles.row, { borderColor: colors.border }]}
    >
      <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
      <Feather
        name={
          open === undefined
            ? "chevron-right"
            : open
              ? "chevron-up"
              : "chevron-down"
        }
        size={18}
        color={colors.mutedForeground}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 54,
    borderTopWidth: 1,
  },
  label: { fontSize: 18, lineHeight: 25, fontFamily: "Jost_400Regular" },
});
