import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MagicalAction } from "@/components/MagicalSurface";
import { BirthdayToday } from "@/components/BirthdayToday";
import { PlanetAges } from "@/components/PlanetAges";
import { PictureCredits } from "@/components/PictureCredits";
import { ShareYourNumbers } from "@/components/ShareYourNumbers";
import { SinceYouOpened } from "@/components/SinceYouOpened";
import { StarField } from "@/components/StarField";
import { TravelBack } from "@/components/TravelBack";
import { YouAreHere, type GalaxyNow } from "@/components/YouAreHere";
import { YouRow } from "@/components/YouRow";
import { refreshBirthdayReminders } from "@/constants/birthdayReminders";
import {
  getPersonalTravelMetrics,
  parseBirthdayInput,
} from "@/constants/personalInsights";
import {
  comingBirthdays,
  comingWords,
  whenWords,
} from "@/constants/planetBirthdays";
import { galaxyDistanceKm } from "@/constants/youFacts";
import { useBirthday } from "@/hooks/useBirthday";
import { useColors } from "@/hooks/useColors";
import { useResetScrollOnFocus } from "@/hooks/useResetScrollOnFocus";

// Adds the slashes as someone types a date, so "14061995" becomes "14/06/1995".
function formatBirthdayTyping(text: string): string {
  const digits = text.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export default function YouScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    birthday,
    loading,
    error: storageError,
    saveBirthday,
    clearBirthday,
  } = useBirthday();
  const [dateInput, setDateInput] = useState("");
  const [error, setError] = useState("");
  const [travelling, setTravelling] = useState(false);
  const [agesOpen, setAgesOpen] = useState(false);
  // The journey begins from the galaxy exactly as it stands when they tap.
  const holdGalaxy = useRef<((then: (g: GalaxyNow) => void) => void) | null>(
    null,
  );
  const scrolled = useRef(0);
  const beginJourney = () =>
    holdGalaxy.current?.((g) =>
      router.push({
        pathname: "/journey",
        params: {
          x: g.x.toFixed(1),
          y: (g.y - scrolled.current).toFixed(1),
          size: g.size.toFixed(1),
          angle: g.angle.toFixed(2),
        },
      }),
    );
  const scrollRef = useRef<ScrollView>(null);
  useResetScrollOnFocus(scrollRef);

  const topPad = Platform.OS === "web" ? 0 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const handleSave = async () => {
    const result = parseBirthdayInput(dateInput, new Date());
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError("");
    await saveBirthday(result.date).catch(() => undefined);
    // A new birthday moves every reminder that was set from the old one.
    refreshBirthdayReminders().catch(() => undefined);
  };

  if (loading) {
    return (
      <View
        style={[styles.container, { backgroundColor: colors.background }]}
      />
    );
  }

  const metrics = birthday ? getPersonalTravelMetrics(birthday, now) : null;
  const next = birthday ? comingBirthdays(birthday, now, 1)[0] : null;
  const today = next !== null && whenWords(next.day, now) === "today";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StarField count={50} containerOpacity={0.25} />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => {
          scrolled.current = e.nativeEvent.contentOffset.y;
        }}
      >
        <YouAreHere topPad={topPad} hold={holdGalaxy} onPress={beginJourney} />
        <Text
          style={[styles.title, { color: colors.foreground, top: topPad + 20 }]}
        >
          You
        </Text>

        <View style={styles.page}>
          <SinceYouOpened />
          <MagicalAction
            onPress={beginJourney}
            accessibilityRole="button"
            accessibilityHint="About a minute, from here to everything we can see"
            contentStyle={styles.saveBtn}
            style={styles.begin}
          >
            <Text style={[styles.beginText, { color: colors.foreground }]}>
              Begin your journey
            </Text>
          </MagicalAction>

          {birthday && metrics && next ? (
            <>
              {today ? (
                <BirthdayToday birthday={birthday} next={next} now={now} />
              ) : null}

              <View style={styles.rows}>
                <YouRow
                  label="Your age on each planet"
                  detail={today ? undefined : comingWords(next, now)}
                  open={agesOpen}
                  onPress={() => setAgesOpen((was) => !was)}
                />
                {agesOpen ? (
                  <PlanetAges
                    birthday={birthday}
                    now={now}
                    next={today ? null : next}
                  />
                ) : null}
                <YouRow
                  label="Go back in time"
                  onPress={() => setTravelling(true)}
                />
                <ShareYourNumbers
                  sunKm={metrics.approximateOrbitDistanceKm}
                  galaxyKm={galaxyDistanceKm(birthday, now)}
                  trips={metrics.completedSolarOrbits}
                />
                <YouRow
                  label="Reminders"
                  onPress={() => router.push("/reminders")}
                />
              </View>

              <TouchableOpacity
                onPress={async () => {
                  try {
                    await clearBirthday();
                    setDateInput("");
                    refreshBirthdayReminders().catch(() => undefined);
                  } catch {
                    // The hook exposes a recoverable storage error beside the form.
                  }
                }}
                style={styles.linkBtn}
                accessibilityRole="button"
              >
                <Text
                  style={[styles.linkText, { color: colors.mutedForeground }]}
                >
                  Change birthday
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={styles.form}>
                <Text style={[styles.body, { color: colors.foreground }]}>
                  Add your birthday to see your lap of the Sun, and when your
                  next birthday is on every planet. It stays on this phone.
                </Text>
                <View
                  style={[
                    styles.inputWrap,
                    {
                      borderColor: colors.luminousBorder,
                      backgroundColor: colors.glassStrong,
                    },
                  ]}
                >
                  <TextInput
                    value={dateInput}
                    onChangeText={(text) =>
                      setDateInput(formatBirthdayTyping(text))
                    }
                    maxLength={10}
                    accessibilityLabel="Your birthday, as day, month and year"
                    placeholder="DD/MM/YYYY"
                    placeholderTextColor={colors.mutedForeground + "80"}
                    style={[styles.input, { color: colors.foreground }]}
                    keyboardType="number-pad"
                    returnKeyType="done"
                    onSubmitEditing={handleSave}
                  />
                </View>
                {error || storageError ? (
                  <Text
                    style={[styles.errorText, { color: colors.destructive }]}
                  >
                    {error || storageError}
                  </Text>
                ) : null}
                <MagicalAction
                  onPress={handleSave}
                  accessibilityRole="button"
                  contentStyle={styles.saveBtn}
                >
                  <Text
                    style={[styles.saveBtnText, { color: colors.foreground }]}
                  >
                    Show me
                  </Text>
                </MagicalAction>
              </View>
              <YouRow
                label="Reminders"
                onPress={() => router.push("/reminders")}
              />
            </>
          )}

          <PictureCredits />
        </View>
      </ScrollView>

      {birthday ? (
        <TravelBack
          visible={travelling}
          birthday={birthday}
          onClose={() => setTravelling(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    position: "absolute",
    left: 24,
    fontSize: 36,
    fontFamily: "Jost_600SemiBold",
  },
  page: { paddingHorizontal: 24 },
  rows: { marginTop: 10 },
  begin: { marginBottom: 16 },
  beginText: { fontSize: 18, lineHeight: 25, fontFamily: "Jost_600SemiBold" },
  form: { gap: 16, marginBottom: 34 },
  inputWrap: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  input: {
    fontSize: 18,
    fontFamily: "Jost_400Regular",
  },
  errorText: { fontSize: 14, fontFamily: "Jost_400Regular" },
  saveBtn: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: "center",
    width: "100%",
  },
  saveBtnText: {
    fontSize: 16,
    fontFamily: "Jost_600SemiBold",
  },
  body: { fontSize: 16, lineHeight: 24, fontFamily: "Jost_400Regular" },
  linkBtn: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    marginTop: 14,
  },
  linkText: {
    fontSize: 14,
    fontFamily: "Jost_400Regular",
    textDecorationLine: "underline",
  },
});
