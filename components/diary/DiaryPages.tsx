import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { diary } from "@/components/diary/styles";
import type { Written } from "@/components/diary/types";
import { diaryMonths } from "@/constants/journal";
import { destinationOf, hasArrived, type Note } from "@/constants/notes";
import { useColors } from "@/hooks/useColors";

const whereabouts = (note: Note, now: number) =>
  hasArrived(note, now)
    ? `Reached ${destinationOf(note).name}`
    : `On its way to ${destinationOf(note).name}`;

interface Props {
  pages: Written[];
  now: number;
  onOpen: (page: Written) => void;
}

/** The pages already written: the day down the left, the first few lines beside it. */
export function DiaryPages({ pages, now, onOpen }: Props) {
  const colors = useColors();
  return (
    <>
      {diaryMonths(pages, now).map((month) => (
        <View key={month.name} style={styles.month}>
          <Text
            accessibilityRole="header"
            style={[diary.weekday, { color: colors.mutedForeground }]}
          >
            {month.name}
          </Text>
          {month.days.map((day) => (
            <View key={day.key} style={styles.day}>
              <View style={styles.when}>
                <Text style={[styles.number, { color: colors.foreground }]}>
                  {day.date}
                </Text>
                <Text style={[diary.small, { color: colors.mutedForeground }]}>
                  {day.weekday}
                </Text>
              </View>
              <View style={styles.pages}>
                {day.pages.map((page) => (
                  <Pressable
                    key={page.id}
                    onPress={() => onOpen(page)}
                    accessibilityRole="button"
                    accessibilityHint="Opens this page"
                    style={({ pressed }) => [
                      styles.page,
                      { opacity: pressed ? 0.6 : 1 },
                    ]}
                  >
                    <Text
                      numberOfLines={3}
                      style={[diary.body, { color: colors.foreground }]}
                    >
                      {page.text}
                    </Text>
                    {page.note && (
                      <Text style={[diary.small, { color: colors.primary }]}>
                        {whereabouts(page.note, now)}
                      </Text>
                    )}
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  month: { gap: 20, marginTop: 36 },
  day: { flexDirection: "row", gap: 14 },
  when: { width: 42 },
  number: {
    fontSize: 27,
    lineHeight: 30,
    fontFamily: "Marcellus_400Regular",
    fontVariant: ["lining-nums"],
  },
  pages: { flex: 1, gap: 16 },
  page: { gap: 4, minHeight: 44 },
});
