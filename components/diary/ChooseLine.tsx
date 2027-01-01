import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { diary } from "@/components/diary/styles";
import {
  CHOOSE_A_LINE,
  linesToSend,
  TOO_LONG_TO_SEND,
} from "@/constants/journal";
import { MAX_NOTE_LINE } from "@/constants/notes";
import { useColors } from "@/hooks/useColors";

/** A page is longer than a note can carry, so one line of it goes and the page stays. */
export function ChooseLine({
  text,
  onChoose,
}: {
  text: string;
  onChoose: (line: string) => void;
}) {
  const colors = useColors();
  const lines = linesToSend(text, MAX_NOTE_LINE);
  return (
    <View>
      <Text
        accessibilityRole="header"
        style={[diary.title, { color: colors.foreground }]}
      >
        Which line should go?
      </Text>
      <Text style={[diary.body, styles.why, { color: colors.mutedForeground }]}>
        {lines.length ? CHOOSE_A_LINE : TOO_LONG_TO_SEND(MAX_NOTE_LINE)}
      </Text>
      {lines.map((line) => (
        <Pressable
          key={line}
          onPress={() => onChoose(line)}
          accessibilityRole="button"
          accessibilityHint="Sends this line"
          style={({ pressed }) => [
            styles.line,
            { borderColor: colors.border, opacity: pressed ? 0.6 : 1 },
          ]}
        >
          <Text style={[diary.body, { color: colors.foreground }]}>{line}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  why: { marginTop: 10, marginBottom: 18 },
  line: { borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 14 },
});
