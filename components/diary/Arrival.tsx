import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { diary } from "@/components/diary/styles";
import { SolidButton } from "@/components/SolidButton";
import { destinationOf, type Note } from "@/constants/notes";
import { useColors } from "@/hooks/useColors";

/** At the top of the diary until it has been watched: a note has got where it was going. */
export function Arrival({ note, onSee }: { note: Note; onSee: () => void }) {
  const colors = useColors();
  return (
    <View style={[styles.wrap, { borderColor: colors.border }]}>
      <Text
        accessibilityRole="header"
        style={[diary.title, { color: colors.foreground }]}
      >
        Your note has reached {destinationOf(note).name}.
      </Text>
      <Text
        numberOfLines={2}
        style={[diary.body, { color: colors.mutedForeground }]}
      >
        {note.text}
      </Text>
      <SolidButton label="See it arrive" onPress={onSee} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
    marginBottom: 24,
    paddingBottom: 28,
    paddingTop: 8,
  },
});
