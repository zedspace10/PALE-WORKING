import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BirthOrrery } from "@/components/BirthOrrery";
import { MagicalAction } from "@/components/MagicalSurface";
import { PictureCredits } from "@/components/PictureCredits";
import { ShareYourNumbers } from "@/components/ShareYourNumbers";
import { StarField } from "@/components/StarField";
import { BirthMoon, CosmicAddress, MovingNow } from "@/components/YouSections";
import {
  formatApproximateDistance,
  getPersonalTravelMetrics,
  parseBirthdayInput,
} from "@/constants/personalInsights";
import { requestGuide } from "@/constants/tabGuide";
import {
  bigKmWords,
  EXOPLANETS_NOW_WORDS,
  galaxyDistanceKm,
  knownWhenBorn,
  withoutAbout,
} from "@/constants/youFacts";
import { useBirthday } from "@/hooks/useBirthday";
import { useColors } from "@/hooks/useColors";
import { useFirstName } from "@/hooks/useFirstName";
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
  const { name, saveName } = useFirstName();
  const [nameInput, setNameInput] = useState("");
  const [dateInput, setDateInput] = useState("");
  const [addressSeen, setAddressSeen] = useState(false);
  const addressY = useRef<number | null>(null);
  const [error, setError] = useState("");
  const scrollRef = useRef<ScrollView>(null);
  useResetScrollOnFocus(scrollRef);

  const topPad = Platform.OS === "web" ? 0 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (name) setNameInput(name);
  }, [name]);

  const handleSave = async () => {
    const result = parseBirthdayInput(dateInput, new Date());
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError("");
    await saveName(nameInput).catch(() => undefined);
    await saveBirthday(result.date).catch(() => undefined);
  };

  if (loading) {
    return (
      <View
        style={[styles.container, { backgroundColor: colors.background }]}
      />
    );
  }

  if (!birthday) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StarField count={50} containerOpacity={0.3} />
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={{
            paddingTop: topPad + 20,
            paddingBottom: bottomPad + 100,
            paddingHorizontal: 28,
            gap: 20,
          }}
        >
          <Text style={[styles.title, { color: colors.foreground }]}>You</Text>
          <Text style={[styles.onboardText, { color: colors.mutedForeground }]}>
            Add your birthday to see the planets as they were on the day you
            were born, how far you have travelled since, and where you are in
            the universe. Your name is optional. Both stay on this phone.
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
              value={nameInput}
              onChangeText={setNameInput}
              maxLength={30}
              accessibilityLabel="Your first name, if you want to add it"
              placeholder="First name (optional)"
              placeholderTextColor={colors.mutedForeground + "80"}
              style={[styles.input, { color: colors.foreground }]}
              autoCapitalize="words"
              autoComplete="given-name"
              returnKeyType="next"
            />
          </View>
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
              onChangeText={(text) => setDateInput(formatBirthdayTyping(text))}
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
          {error ? (
            <Text style={[styles.errorText, { color: colors.destructive }]}>
              {error}
            </Text>
          ) : null}
          {storageError ? (
            <Text style={[styles.errorText, { color: colors.destructive }]}>
              {storageError}
            </Text>
          ) : null}
          <MagicalAction
            onPress={handleSave}
            accessibilityRole="button"
            contentStyle={styles.saveBtn}
          >
            <Text style={[styles.saveBtnText, { color: colors.foreground }]}>
              Show me
            </Text>
          </MagicalAction>

          <TouchableOpacity
            onPress={requestGuide}
            style={styles.linkBtn}
            accessibilityRole="button"
          >
            <Text style={[styles.linkText, { color: colors.mutedForeground }]}>
              Show me around PALE
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  const metrics = getPersonalTravelMetrics(birthday, now);
  const galaxyKm = galaxyDistanceKm(birthday, now);
  const thenLine = knownWhenBorn(birthday);
  const laps = metrics.completedSolarOrbits;
  const bornOn = birthday.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const sunKm = withoutAbout(
    formatApproximateDistance(metrics.approximateOrbitDistanceKm),
  );
  const milkyWayKm = withoutAbout(bigKmWords(galaxyKm));
  const strong = { color: colors.primary, fontFamily: "Inter_600SemiBold" };
  const then = thenLine ? thenLine.replace(" that year", "") : null;
  const since = name ? `${name}, since ${bornOn}` : `Since ${bornOn}`;
  const { height: screenHeight } = Dimensions.get("window");

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StarField count={70} containerOpacity={0.35} />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{
          paddingTop: topPad + 20,
          paddingBottom: bottomPad + 100,
          paddingHorizontal: 28,
        }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={100}
        onScroll={(e) => {
          const y = addressY.current;
          if (
            !addressSeen &&
            y != null &&
            e.nativeEvent.contentOffset.y + screenHeight * 0.85 > y
          )
            setAddressSeen(true);
        }}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>You</Text>

        <BirthOrrery birthday={birthday} now={now} />

        <Text style={[styles.lead, { color: colors.foreground }]}>
          {laps === 0
            ? `${since}, you have been on your first trip around the Sun.`
            : `${since}, you have been around the Sun ${laps} ${laps === 1 ? "time" : "times"}.`}
        </Text>

        <Text style={[styles.para, { color: colors.mutedForeground }]}>
          That is about <Text style={strong}>{sunKm} km</Text> with Earth, and
          about <Text style={strong}>{milkyWayKm} km</Text>{" "}
          {"around the middle of the Milky Way"} with the Sun.
        </Text>

        <MovingNow />

        <BirthMoon birthday={birthday} />

        <View
          onLayout={(e) => {
            addressY.current = e.nativeEvent.layout.y;
            if (e.nativeEvent.layout.y < screenHeight * 0.85)
              setAddressSeen(true);
          }}
        >
          <CosmicAddress name={name} show={addressSeen} />
        </View>

        {then ? (
          <Text
            style={[
              styles.para,
              styles.afterSection,
              { color: colors.mutedForeground },
            ]}
          >
            The year you were born,{" "}
            {then.charAt(0).toLowerCase() + then.slice(1)} Today we know of{" "}
            {EXOPLANETS_NOW_WORDS}.
          </Text>
        ) : null}

        <Text
          style={[
            styles.para,
            then ? null : styles.afterSection,
            { color: colors.mutedForeground },
          ]}
        >
          Most of the hydrogen in you was made in the first few minutes after
          the Big Bang. It is about 13.8 billion years old.
        </Text>

        <ShareYourNumbers
          sunKm={metrics.approximateOrbitDistanceKm}
          galaxyKm={galaxyKm}
          trips={laps}
        />

        <View style={styles.links}>
          <TouchableOpacity
            onPress={requestGuide}
            style={styles.linkBtn}
            accessibilityRole="button"
          >
            <Text style={[styles.linkText, { color: colors.mutedForeground }]}>
              Show me around PALE
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={async () => {
              try {
                await clearBirthday();
                setDateInput("");
              } catch {
                // The hook exposes a recoverable storage error beside the form.
              }
            }}
            style={styles.linkBtn}
            accessibilityRole="button"
          >
            <Text style={[styles.linkText, { color: colors.mutedForeground }]}>
              Change your details
            </Text>
          </TouchableOpacity>
        </View>

        <PictureCredits />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.4,
  },
  lead: {
    fontSize: 24,
    lineHeight: 32,
    fontFamily: "Inter_500Medium",
    letterSpacing: -0.3,
    marginTop: 14,
    marginBottom: 18,
  },
  para: {
    fontSize: 16,
    lineHeight: 25,
    fontFamily: "Inter_400Regular",
    marginBottom: 14,
  },
  onboardText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 24,
  },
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
  afterSection: { marginTop: 18 },
  links: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    marginTop: 30,
  },
  linkBtn: { alignItems: "center", paddingVertical: 10 },
  linkText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textDecorationLine: "underline",
  },
});
