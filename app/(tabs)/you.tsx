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
import { NextBirthday } from "@/components/NextBirthday";
import { NotesOnTheirWay } from "@/components/NotesOnTheirWay";
import { PictureCredits } from "@/components/PictureCredits";
import { ShareYourNumbers } from "@/components/ShareYourNumbers";
import { SinceYouOpened } from "@/components/SinceYouOpened";
import { StarField } from "@/components/StarField";
import { TravelBack } from "@/components/TravelBack";
import { YouAreHere } from "@/components/YouAreHere";
import { refreshBirthdayReminders } from "@/constants/birthdayReminders";
import { lifeOnCalendar } from "@/constants/cosmicCalendar";
import {
  getPersonalTravelMetrics,
  parseBirthdayInput,
} from "@/constants/personalInsights";
import {
  currentLap,
  galaxyDistanceKm,
  yearFraction,
  type YouStop,
} from "@/constants/youFacts";
import { useBirthday } from "@/hooks/useBirthday";
import { useColors } from "@/hooks/useColors";
import { useExploreContext } from "@/hooks/useExploreContext";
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
  const [stop, setStop] = useState<YouStop>(0);
  // Only a location they have already shared for Tonight's Sky. This page never asks for one.
  const { where } = useExploreContext();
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
  const lap = birthday ? currentLap(birthday, now) : null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StarField count={50} containerOpacity={0.25} />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        <YouAreHere
          topPad={topPad}
          stop={stop}
          onStop={setStop}
          orbit={lap ? lap.fraction : yearFraction(now)}
          lap={lap !== null}
        />
        <Text
          style={[styles.title, { color: colors.foreground, top: topPad + 20 }]}
        >
          You
        </Text>

        <View style={styles.page}>
          <SinceYouOpened stop={stop} lat={where?.lat ?? null} lap={lap} />

          {birthday && lap && metrics ? (
            <>
              <NextBirthday birthday={birthday} now={now} />

              <NotesOnTheirWay />

              <View style={[styles.moment, { borderColor: colors.border }]}>
                <Text
                  style={[
                    styles.momentLabel,
                    { color: colors.mutedForeground },
                  ]}
                >
                  Your moment in time
                </Text>
                <Text style={[styles.body, { color: colors.foreground }]}>
                  If the universe&apos;s whole history were squeezed into one
                  year, you were born{" "}
                  <Text style={[styles.strong, { color: colors.primary }]}>
                    {lifeOnCalendar(birthday, now)}
                  </Text>{" "}
                  before midnight on 31 December.
                </Text>
                <TouchableOpacity
                  onPress={() => setTravelling(true)}
                  accessibilityRole="button"
                  style={[
                    styles.momentBtn,
                    { borderColor: colors.primary + "66" },
                  ]}
                >
                  <Text
                    style={[styles.momentBtnText, { color: colors.foreground }]}
                  >
                    Go back in time
                  </Text>
                </TouchableOpacity>
              </View>

              <ShareYourNumbers
                sunKm={metrics.approximateOrbitDistanceKm}
                galaxyKm={galaxyDistanceKm(birthday, now)}
                trips={metrics.completedSolarOrbits}
              />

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
              <NotesOnTheirWay />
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
    left: 28,
    fontSize: 32,
    fontFamily: "Newsreader_500Medium",
    letterSpacing: -0.4,
  },
  page: { paddingHorizontal: 28 },
  form: { gap: 16, marginBottom: 34 },
  inputWrap: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  input: {
    fontSize: 18,
    fontFamily: "Inter_400Regular",
    letterSpacing: 1,
  },
  errorText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  saveBtn: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: "center",
    width: "100%",
  },
  saveBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.2,
  },
  body: { fontSize: 16, lineHeight: 24, fontFamily: "Inter_400Regular" },
  strong: { fontFamily: "Inter_600SemiBold" },
  moment: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 6,
    marginBottom: 26,
  },
  momentLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    marginBottom: 2,
  },
  momentBtn: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 22,
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 18,
    marginTop: 12,
  },
  momentBtnText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  linkBtn: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    marginTop: 16,
    marginBottom: 10,
  },
  linkText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textDecorationLine: "underline",
  },
});
