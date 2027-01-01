import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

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
      style={[styles.row, { borderColor: colors.border }]}
    >
      <View style={styles.words}>
        <Text style={[styles.label, { color: colors.foreground }]}>
          {label}
        </Text>
        {detail ? (
          <Text style={[styles.detail, { color: colors.mutedForeground }]}>
            {detail}
          </Text>
        ) : null}
      </View>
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
    minHeight: 56,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  words: { flex: 1, paddingRight: 12 },
  detail: { fontSize: 16, lineHeight: 22, fontFamily: "Jost_400Regular" },
  label: { fontSize: 18, lineHeight: 25, fontFamily: "Jost_500Medium" },
});
