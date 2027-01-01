import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CalmPressable } from "@/components/CalmPressable";
import { EclipseCard } from "@/components/EclipseCard";
import { StarField } from "@/components/StarField";
import { getTodaysEntry } from "@/constants/observatory";
import { observatoryTonight } from "@/constants/observatorySky";
import { getTonightsEvent } from "@/constants/skyEvents";
import { moonTonight, planetsTonight } from "@/constants/skyTonight";
import { calmSpace, calmTypography } from "@/constants/ui";
import { useColors } from "@/hooks/useColors";
import { useGoBack } from "@/hooks/useGoBack";
import { useSkyContext } from "@/hooks/useSkyContext";

/** The Observatory: one story a day, then what is up tonight. It never asks for a location. */
export default function ObservatoryScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const goBack = useGoBack("/(tabs)");
  const { where, now } = useSkyContext();
  const top = Platform.OS === "web" ? 20 : insets.top;
  const bottom = Platform.OS === "web" ? 20 : insets.bottom;

  const story = getTodaysEntry();
  const findStory = observatoryTonight(story.id, where, now);
  const sky = useMemo(
    () => [
      { name: "The Moon", line: moonTonight(where, now) },
      ...planetsTonight(where, now),
    ],
    [where, now],
  );
  const event = getTonightsEvent(now, where?.lat);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StarField count={70} containerOpacity={0.4} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: top + 82, paddingBottom: bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          Today&apos;s story
        </Text>
        <Text
          accessibilityRole="header"
          style={[styles.title, { color: colors.foreground }]}
        >
          {story.location}
        </Text>
        <Text style={[styles.body, { color: colors.mutedForeground }]}>
          {story.locationDetail}
        </Text>
        <Text style={[styles.body, styles.story, { color: colors.foreground }]}>
          {story.reflection}
        </Text>
        <Text style={[styles.small, { color: colors.mutedForeground }]}>
          {story.distance}
        </Text>
        {findStory ? (
          <Text style={[styles.body, { color: colors.primary }]}>
            {findStory}
          </Text>
        ) : null}

        <Text
          accessibilityRole="header"
          style={[styles.heading, { color: colors.foreground }]}
        >
          In the sky tonight
        </Text>
        {event ? (
          <View style={[styles.row, { borderColor: colors.border }]}>
            <Text style={[styles.name, { color: colors.primary }]}>
              {event.title}
            </Text>
            <Text style={[styles.body, { color: colors.mutedForeground }]}>
              {event.line}
            </Text>
          </View>
        ) : null}
        {sky.map((s) => (
          <View
            key={s.name}
            accessible
            style={[styles.row, { borderColor: colors.border }]}
          >
            <Text style={[styles.name, { color: colors.foreground }]}>
              {s.name}
            </Text>
            <Text style={[styles.body, { color: colors.mutedForeground }]}>
              {s.line}
            </Text>
          </View>
        ))}

        <CalmPressable
          onPress={() => router.push("/tonight-sky")}
          accessibilityRole="button"
          style={[
            styles.button,
            { borderColor: colors.primary, backgroundColor: colors.card },
          ]}
        >
          <Text style={[styles.buttonText, { color: colors.foreground }]}>
            See where to look
          </Text>
        </CalmPressable>

        <EclipseCard where={where} now={now} />

        <TouchableOpacity
          onPress={() => router.push("/reminders")}
          accessibilityRole="button"
          style={styles.link}
        >
          <Text style={[styles.linkText, { color: colors.primary }]}>
            Get a new story each evening
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <View
        pointerEvents="none"
        style={[
          styles.bar,
          { height: top + 62, backgroundColor: colors.background },
        ]}
      >
        <Text
          accessibilityRole="header"
          style={[styles.barTitle, { color: colors.foreground }]}
        >
          The Observatory
        </Text>
      </View>
      <TouchableOpacity
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={[styles.back, { top: top + 12 }]}
      >
        <Feather name="arrow-left" size={22} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 560,
    paddingHorizontal: 28,
  },
  bar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 14,
  },
  barTitle: {
    fontSize: 18,
    lineHeight: 25,
    fontFamily: "YsabeauOffice_700Bold",
  },
  back: {
    position: "absolute",
    left: 16,
    padding: 11,
    borderRadius: 22,
    backgroundColor: "rgba(5,7,12,0.85)",
  },
  label: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: "YsabeauOffice_600SemiBold",
  },
  title: {
    fontSize: 36,
    lineHeight: 42,
    fontFamily: "YsabeauOffice_700Bold",
    marginTop: 2,
  },
  body: { fontSize: 16, lineHeight: 24, fontFamily: "YsabeauOffice_500Medium" },
  story: { fontSize: 18, lineHeight: 28, marginTop: 18 },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: "YsabeauOffice_500Medium",
    marginTop: 12,
    marginBottom: 8,
  },
  heading: {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: "YsabeauOffice_700Bold",
    marginTop: 36,
    marginBottom: 12,
  },
  row: { borderTopWidth: 1, paddingVertical: 14, gap: 2 },
  name: {
    fontSize: 18,
    lineHeight: 25,
    fontFamily: "YsabeauOffice_600SemiBold",
  },
  button: {
    minHeight: 54,
    borderWidth: 1,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
    marginBottom: 14,
  },
  buttonText: { ...calmTypography.button },
  link: {
    minHeight: calmSpace.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  linkText: { fontSize: 16, fontFamily: "YsabeauOffice_600SemiBold" },
});
