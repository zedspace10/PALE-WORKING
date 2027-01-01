import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { LetGo } from "@/components/diary/LetGo";
import { diary } from "@/components/diary/styles";
import {
  carriedSince,
  dayOf,
  LET_GO_KEPT_ASK,
  timeOf,
  weekdayOf,
  type JournalEntry,
} from "@/constants/journal";
import { useColors } from "@/hooks/useColors";

interface Props {
  entry: JournalEntry;
  now: number;
  onChange: () => void;
  onSend: () => void;
  onLetGo: () => void;
}

/** A page from before, open to read. */
export function KeptPage({ entry, now, onChange, onSend, onLetGo }: Props) {
  const colors = useColors();
  const carried = carriedSince(entry.at, now);
  const link = (label: string, onPress: () => void) => (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      style={diary.tap}
    >
      <Text style={[diary.link, { color: colors.foreground }]}>{label}</Text>
    </TouchableOpacity>
  );
  return (
    <View>
      <Text style={[diary.weekday, { color: colors.mutedForeground }]}>
        {weekdayOf(entry.at)}, {timeOf(entry.at)}
      </Text>
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[diary.date, { color: colors.foreground }]}
      >
        {dayOf(entry.at, now)}
      </Text>
      <Text
        selectable
        style={[diary.words, styles.words, { color: colors.foreground }]}
      >
        {entry.text}
      </Text>
      {carried && (
        <Text
          style={[
            diary.body,
            styles.carried,
            { color: colors.mutedForeground },
          ]}
        >
          {carried}
        </Text>
      )}
      <View style={[diary.row, styles.actions]}>
        {link("Change it", onChange)}
        {link("Send it to the stars", onSend)}
        <LetGo id={entry.id} ask={LET_GO_KEPT_ASK} onLetGo={onLetGo} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  words: { marginTop: 20 },
  carried: { marginTop: 32 },
  actions: { marginTop: 24 },
});
