import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CalmPressable } from "@/components/CalmPressable";
import { CardArtwork } from "@/components/CardArtwork";
import { MagicalAction } from "@/components/MagicalSurface";
import { PaleDotHero } from "@/components/PaleDotHero";
import { eveningLine } from "@/constants/eveningLine";
import { useExploreContext } from "@/hooks/useExploreContext";
import { EclipseCard } from "@/components/EclipseCard";
import { StarField } from "@/components/StarField";
import { NightlyReminderToggle } from "@/components/NightlyReminderToggle";
import { areNotificationsEnabled } from "@/constants/notifications";
import { getTodaysEntry } from "@/constants/observatory";
import { observatoryTonight } from "@/constants/observatorySky";
import { calmSpace, calmSurface, calmTypography } from "@/constants/ui";
import { useBirthday } from "@/hooks/useBirthday";
import { useColors } from "@/hooks/useColors";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useResetScrollOnFocus } from "@/hooks/useResetScrollOnFocus";

// The quiet invitation on the Observatory card is shown for a person's first few openings of
// the card only, and never once the reminder is on.
const REMINDER_HINT_KEY = "@pale_reminder_hint_views";
const REMINDER_HINT_LIMIT = 3;

export default function HomeScreen() {
  const colors = useColors();
  const todaysEntry = getTodaysEntry();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { birthday } = useBirthday();
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<ScrollView>(null);
  useResetScrollOnFocus(scrollRef);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [obsExpanded, setObsExpanded] = useState(false);
  const [reminderOn, setReminderOn] = useState<boolean | null>(null);
  const [hintViews, setHintViews] = useState(REMINDER_HINT_LIMIT);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      areNotificationsEnabled()
        .then((on) => alive && setReminderOn(on))
        .catch(() => undefined);
      AsyncStorage.getItem(REMINDER_HINT_KEY)
        .then((raw) => alive && setHintViews(Number(raw) || 0))
        .catch(() => undefined);
      return () => {
        alive = false;
      };
    }, []),
  );

  const showReminderHint =
    reminderOn === false && hintViews < REMINDER_HINT_LIMIT;

  const toggleObservatory = () => {
    const opening = !obsExpanded;
    setObsExpanded(opening);
    if (opening && showReminderHint) {
      const next = hintViews + 1;
      setHintViews(next);
      AsyncStorage.setItem(REMINDER_HINT_KEY, String(next)).catch(
        () => undefined,
      );
    }
    if (!opening) {
      // The reminder may have been switched on inside the card.
      areNotificationsEnabled()
        .then(setReminderOn)
        .catch(() => undefined);
    }
  };
  const userDays = birthday
    ? Math.max(0, Math.floor((Date.now() - birthday.getTime()) / 86_400_000))
    : null;

  // After dark, one line about the best thing to look at tonight.
  const { where, now } = useExploreContext();
  const tonightLine = eveningLine(where, now);
  const entryTonight = observatoryTonight(todaysEntry.id, where, now);

  // Animations
  const youAreHereOpacity = useRef(new Animated.Value(0)).current;
  const counterOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      youAreHereOpacity.setValue(1);
      counterOpacity.setValue(1);
      return;
    }

    // "You are here." fades in after 1s
    const fadeIn = Animated.sequence([
      Animated.delay(250),
      Animated.timing(youAreHereOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.delay(120),
      Animated.timing(counterOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]);
    fadeIn.start();

    return () => fadeIn.stop();
  }, [counterOpacity, reduceMotion, youAreHereOpacity]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StarField count={90} containerOpacity={0.85} drift={10} />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: bottomPad + 84 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero: the white dot. It takes the free space and centres in it, so the cards sit just
            above the tab bar and the page never ends in an empty gap. It scrolls if the cards grow. */}
        <View style={[styles.hero, { paddingTop: topPad + 16 }]}>
          <PaleDotHero
            days={userDays}
            reduceMotion={reduceMotion}
            onSetBirthday={() => router.push("/(tabs)/you")}
            tonight={tonightLine}
            onTonight={() => router.push("/tonight-sky")}
          />
        </View>

        <View
          style={[styles.content, { paddingHorizontal: 20, paddingTop: 12 }]}
        >
          <EclipseCard where={where} now={now} />

          {/* The Observatory: today's entry */}
          <CalmPressable
            onPress={toggleObservatory}
            accessibilityRole="button"
            accessibilityState={{ expanded: obsExpanded }}
            style={[
              styles.obsCard,
              {
                backgroundColor: colors.card,
                borderColor: obsExpanded
                  ? colors.primary + "66"
                  : colors.border,
              },
            ]}
          >
            <CardArtwork name="observatory" />
            <View style={styles.obsHeader}>
              <View style={styles.obsHeaderLeft}>
                <Text
                  style={[styles.cardLabel, { color: colors.mutedForeground }]}
                >
                  The Observatory
                </Text>
                <Text style={[styles.obsTitle, { color: colors.foreground }]}>
                  {todaysEntry.location}
                </Text>
                <Text
                  style={[styles.obsSub, { color: colors.mutedForeground }]}
                >
                  {todaysEntry.locationDetail}
                </Text>
                {showReminderHint && !obsExpanded ? (
                  <Text style={[styles.obsHint, { color: colors.primary }]}>
                    Get a new one each evening
                  </Text>
                ) : null}
              </View>
              <View style={[styles.obsLive, { backgroundColor: colors.glow }]}>
                <Feather
                  name={obsExpanded ? "chevron-up" : "chevron-down"}
                  size={15}
                  color={colors.primaryStrong}
                />
              </View>
            </View>

            {obsExpanded && (
              <View style={styles.obsBody}>
                <View
                  style={[
                    styles.obsDivider,
                    { backgroundColor: colors.border },
                  ]}
                />
                <Text style={[styles.obsText, { color: colors.foreground }]}>
                  {todaysEntry.reflection}
                </Text>
                <View style={styles.obsMeta}>
                  <Text
                    style={[
                      styles.obsMetaText,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    {todaysEntry.distance}
                  </Text>
                </View>

                {entryTonight ? (
                  <Text
                    style={[
                      styles.obsTonight,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    <Text style={{ color: colors.primary }}>Tonight. </Text>
                    {entryTonight}
                  </Text>
                ) : null}

                <NightlyReminderToggle variant="row" />
              </View>
            )}
          </CalmPressable>

          <MagicalAction
            onPress={() => router.push("/tonight-sky")}
            accessibilityRole="button"
            style={styles.navCardFrame}
            contentStyle={[styles.navCard, styles.universeCard]}
          >
            <CardArtwork name="tonightsSky" />
            <View style={styles.universeCopy}>
              <Text style={[styles.navLabel, { color: colors.foreground }]}>
                Tonight's Sky
              </Text>
              <Text style={[styles.navSub, { color: colors.mutedForeground }]}>
                What you can see from where you are
              </Text>
            </View>
          </MagicalAction>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Hero
  hero: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    overflow: "hidden",
    paddingBottom: 22,
    paddingHorizontal: 24,
    position: "relative",
    width: "100%",
  },
  youAreHere: {
    fontSize: 14,
    fontFamily: "Jost_600SemiBold",
    textAlign: "center",
    color: "#F7F4FF",
    zIndex: 1,
  },
  counters: {
    alignItems: "center",
    alignSelf: "stretch",
    gap: 5,
    marginTop: 7,
    zIndex: 1,
  },
  counterMain: {
    fontSize: 28,
    fontFamily: "Jost_600SemiBold",
    lineHeight: 34,
    maxWidth: 420,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  counterSub: {
    fontSize: 18,
    fontFamily: "Jost_600SemiBold",
    fontVariant: ["tabular-nums"],
    marginTop: 10,
  },
  counterQualifier: {
    ...calmTypography.meta,
    textAlign: "center",
    textTransform: "lowercase",
  },
  counterLabel: {
    fontSize: 12,
    fontFamily: "Jost_500Medium",
    textAlign: "center",
  },
  counterPrompt: {
    ...calmTypography.button,
    textDecorationLine: "none",
  },
  promptButton: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginTop: 12,
    minHeight: calmSpace.touchTarget,
  },

  // Cards
  content: {
    alignSelf: "center",
    gap: 14,
    maxWidth: 760,
    width: "100%",
  },

  obsCard: {
    ...calmSurface,
    padding: 20,
    gap: 0,
    position: "relative",
  },
  obsHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    position: "relative",
    zIndex: 1,
  },
  obsHeaderLeft: { flex: 1, gap: 4 },
  cardLabel: {
    ...calmTypography.meta,
    fontSize: 14,
    lineHeight: 19,
  },
  obsTitle: {
    ...calmTypography.title,
  },
  obsSub: {
    fontSize: 14,
    fontFamily: "Jost_400Regular",
    lineHeight: 22,
  },
  obsHint: {
    fontSize: 14,
    fontFamily: "Jost_500Medium",
    lineHeight: 21,
    marginTop: 6,
  },
  obsLive: {
    alignItems: "center",
    borderRadius: calmSpace.radius.pill,
    height: calmSpace.touchTarget,
    justifyContent: "center",
    marginLeft: 12,
    width: calmSpace.touchTarget,
  },
  obsBody: { gap: 12, marginTop: 16, position: "relative", zIndex: 1 },
  obsDivider: { height: 1, opacity: 0.4 },
  obsText: {
    fontSize: 16,
    fontFamily: "Jost_400Regular",
    lineHeight: 26,
  },
  obsMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  obsTonight: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: "Jost_400Regular",
    marginTop: 10,
  },
  obsMetaText: {
    fontSize: 14,
    fontFamily: "Jost_400Regular",
  },
  obsRead: {
    fontSize: 14,
    fontFamily: "Jost_500Medium",
  },

  // Nav cards
  navCardFrame: {
    borderRadius: calmSpace.radius.large,
  },
  navCard: {
    alignItems: "flex-start",
    justifyContent: "flex-end",
    padding: 18,
    minHeight: 142,
  },
  universeCard: {
    alignItems: "flex-start",
    justifyContent: "flex-end",
    minHeight: 108,
  },
  universeCopy: {
    gap: 3,
    maxWidth: "78%",
    position: "relative",
    zIndex: 1,
  },
  navLabel: {
    ...calmTypography.cardTitle,
  },
  navSub: {
    fontSize: 12,
    fontFamily: "Jost_400Regular",
  },
});
