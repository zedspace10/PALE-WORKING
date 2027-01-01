import { useRouter } from "expo-router";
import React, { useRef } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CalmPressable } from "@/components/CalmPressable";
import { CardArtwork } from "@/components/CardArtwork";
import { EclipseCard } from "@/components/EclipseCard";
import { PaleDotHero } from "@/components/PaleDotHero";
import { PictureOfTheWeek } from "@/components/PictureOfTheWeek";
import { StarField } from "@/components/StarField";
import { eveningTitle } from "@/constants/eveningLine";
import { getTodaysEntry } from "@/constants/observatory";
import { calmSurface } from "@/constants/ui";
import { useBirthday } from "@/hooks/useBirthday";
import { useColors } from "@/hooks/useColors";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useResetScrollOnFocus } from "@/hooks/useResetScrollOnFocus";
import { useSkyContext } from "@/hooks/useSkyContext";
import { useThisWeek } from "@/hooks/useThisWeek";

/** Home: where you are, what is up tonight, and this week's picture. */
export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { birthday } = useBirthday();
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<ScrollView>(null);
  useResetScrollOnFocus(scrollRef);
  const thisWeek = useThisWeek();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const userDays = birthday
    ? Math.max(0, Math.floor((Date.now() - birthday.getTime()) / 86_400_000))
    : null;

  const { where, now } = useSkyContext();
  const story = getTodaysEntry();
  // After dark the best thing to look at leads, and the story follows; by day the story leads.
  const up = eveningTitle(where, now);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StarField count={90} containerOpacity={0.85} drift={10} />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: bottomPad + 84 }}
        showsVerticalScrollIndicator={false}
      >
        {/* The white dot takes the free space and centres in it, so the cards sit just above the
            tab bar and the page never ends in an empty gap. It scrolls if the cards grow. */}
        <View style={[styles.hero, { paddingTop: topPad + 16 }]}>
          <PaleDotHero
            days={userDays}
            reduceMotion={reduceMotion}
            onSetBirthday={() => router.push("/(tabs)/you")}
          />
        </View>

        <View style={styles.content}>
          <EclipseCard where={where} now={now} />

          <CalmPressable
            onPress={() => router.push("/observatory")}
            accessibilityRole="button"
            accessibilityHint="Opens today's story and what is in the sky tonight"
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <CardArtwork name="tonightsSky" />
            <View style={styles.copy}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>
                The Observatory
              </Text>
              <Text style={[styles.title, { color: colors.foreground }]}>
                {up ?? story.location}
              </Text>
              <Text style={[styles.line, { color: colors.mutedForeground }]}>
                {up ? `Today's story: ${story.location}` : story.locationDetail}
              </Text>
            </View>
          </CalmPressable>

          {thisWeek ? (
            <PictureOfTheWeek
              pin={thisWeek}
              onPress={() => router.push("/this-week")}
            />
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    paddingBottom: 22,
    paddingHorizontal: 24,
    width: "100%",
  },
  content: {
    alignSelf: "center",
    gap: 14,
    maxWidth: 760,
    width: "100%",
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  card: {
    ...calmSurface,
    minHeight: 136,
    padding: 20,
    justifyContent: "center",
    overflow: "hidden",
  },
  copy: { maxWidth: "80%", gap: 3 },
  label: {
    fontSize: 14,
    lineHeight: 19,
    fontFamily: "YsabeauOffice_600SemiBold",
  },
  title: { fontSize: 26, lineHeight: 32, fontFamily: "YsabeauOffice_700Bold" },
  line: { fontSize: 16, lineHeight: 23, fontFamily: "YsabeauOffice_500Medium" },
});
