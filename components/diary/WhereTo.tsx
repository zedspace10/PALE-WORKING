import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { DiaryTop } from "@/components/diary/DiaryTop";
import { diary } from "@/components/diary/styles";
import { SolidButton } from "@/components/SolidButton";
import {
  DESTINATIONS,
  journeyWords,
  resolveDestination,
} from "@/constants/notes";
import { useColors } from "@/hooks/useColors";

interface Props {
  words: string;
  /** Nothing is chosen until the person taps a place. */
  to: string | null;
  onTo: (id: string) => void;
  now: number;
  topPad: number;
  bottomPad: number;
  onSend: () => void;
  onBack: () => void;
}

/** Choosing a place, by what it is and how long the light takes to get there. */
export function WhereTo({
  words,
  to,
  onTo,
  now,
  topPad,
  bottomPad,
  onSend,
  onBack,
}: Props) {
  const colors = useColors();
  const chosen = DESTINATIONS.find((d) => d.id === to);
  // One list, nearest first, so choosing is a walk outwards from Earth.
  const [outward] = useState(() =>
    DESTINATIONS.map((place) => ({ place, at: resolveDestination(place, now) }))
      .sort((a, b) => a.at.ly - b.at.ly)
      .map(({ place, at }) => ({ place, time: journeyWords(at) })),
  );
  return (
    <View style={[diary.fill, { paddingTop: topPad }]}>
      <ScrollView contentContainerStyle={[diary.column, { paddingBottom: 64 }]}>
        <DiaryTop onBack={onBack} backLabel="Back to what you wrote" />
        <Text
          accessibilityRole="header"
          style={[diary.title, { color: colors.foreground }]}
        >
          Where should it go?
        </Text>
        <Text
          numberOfLines={3}
          style={[diary.words, styles.words, { color: colors.foreground }]}
        >
          {words}
        </Text>
        <Text
          style={[diary.small, styles.order, { color: colors.mutedForeground }]}
        >
          Nearest first, with how long the light takes. The stars and galaxies
          are further down.
        </Text>
        {outward.map(({ place: d, time }) => {
          const on = d.id === to;
          return (
            <Pressable
              key={d.id}
              onPress={() => onTo(d.id)}
              accessibilityRole="radio"
              accessibilityLabel={`${d.name}, ${time} away at the speed of light`}
              accessibilityState={{ checked: on }}
              style={[styles.place, { borderColor: colors.border }]}
            >
              <View style={styles.names}>
                <Text
                  style={[
                    diary.body,
                    styles.name,
                    { color: on ? colors.primary : colors.foreground },
                  ]}
                >
                  {d.short}
                </Text>
                <Text
                  style={[
                    diary.small,
                    { color: on ? colors.primary : colors.mutedForeground },
                  ]}
                >
                  {time}
                </Text>
              </View>
              {on && (
                <Text style={[diary.small, { color: colors.mutedForeground }]}>
                  {d.line}
                </Text>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
      <View>
        {/* The list fades out above the button, so it is plain that it carries on. */}
        <LinearGradient
          pointerEvents="none"
          colors={[colors.background + "00", colors.background]}
          style={styles.fade}
        />
        <View style={[diary.column, styles.bar, { paddingBottom: bottomPad }]}>
          {chosen ? (
            <SolidButton
              label={`Send it to ${chosen.short}`}
              onPress={onSend}
            />
          ) : (
            <Text style={[diary.link, { color: colors.mutedForeground }]}>
              Tap the place you want.
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  words: { marginTop: 10 },
  order: { marginTop: 16, marginBottom: 18 },
  place: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: 12,
    gap: 4,
  },
  names: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 16,
  },
  name: { flexShrink: 1 },
  fade: { position: "absolute", left: 0, right: 0, top: -56, height: 56 },
  bar: { paddingTop: 12, minHeight: 60, justifyContent: "center" },
});
