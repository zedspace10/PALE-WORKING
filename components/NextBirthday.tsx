import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { ShareBirthday } from "@/components/ShareBirthday";
import {
  areBirthdayRemindersOn,
  setBirthdayReminders,
} from "@/constants/birthdayReminders";
import {
  ageOn,
  birthdayWords,
  comingBirthdays,
  whenWords,
  WORLDS,
} from "@/constants/planetBirthdays";
import { useColors } from "@/hooks/useColors";

/** The next birthday someone has, on whichever planet it falls. There is always one coming. */
export function NextBirthday({ birthday, now }: { birthday: Date; now: Date }) {
  const colors = useColors();
  const [ages, setAges] = useState(false);
  const [on, setOn] = useState(false);
  const [refused, setRefused] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let here = true;
    areBirthdayRemindersOn().then((was) => here && setOn(was));
    return () => {
      here = false;
    };
  }, []);

  const [next] = comingBirthdays(birthday, now, 1);
  const words = birthdayWords(next, now);
  const today = whenWords(next.day, now) === "today";

  const toggle = async () => {
    setBusy(true);
    try {
      const reached = await setBirthdayReminders(!on);
      setRefused(!on && !reached);
      setOn(reached);
    } catch {
      setRefused(!on);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>
        {today ? "Today" : "Coming up for you"}
      </Text>
      <Text
        style={[
          styles.title,
          { color: today ? colors.primary : colors.foreground },
        ]}
      >
        {words.title}
      </Text>
      <Text style={[styles.line, { color: colors.foreground }]}>
        {words.line}
      </Text>
      <View style={styles.links}>
        {today ? (
          <ShareBirthday birthday={birthday} now={now} today={next} />
        ) : null}
        <TouchableOpacity
          onPress={toggle}
          disabled={busy}
          accessibilityRole="switch"
          accessibilityState={{ checked: on, busy }}
          accessibilityLabel="Remind me on the day"
          style={styles.link}
        >
          <Text style={[styles.linkText, { color: colors.primary }]}>
            {on ? "Reminder on" : today ? "Remind me next time" : "Remind me"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setAges((was) => !was)}
          accessibilityRole="button"
          accessibilityState={{ expanded: ages }}
          style={styles.link}
        >
          <Text style={[styles.linkText, { color: colors.primary }]}>
            {ages ? "Hide ages" : "Your age on each planet"}
          </Text>
        </TouchableOpacity>
      </View>
      {refused ? (
        <Text style={[styles.small, { color: colors.mutedForeground }]}>
          Notifications for Nouri are turned off in your phone&apos;s settings.
        </Text>
      ) : null}
      {ages ? (
        <View style={styles.ages}>
          {WORLDS.map((w) => (
            <View
              key={w.name}
              accessible
              style={[styles.age, { borderColor: colors.border }]}
            >
              <Text style={[styles.ageText, { color: colors.foreground }]}>
                {w.name}
              </Text>
              <Text style={[styles.ageNumber, { color: colors.foreground }]}>
                {ageOn(w, birthday, now)}
              </Text>
            </View>
          ))}
          <ShareBirthday birthday={birthday} now={now} today={null} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 30 },
  label: { fontSize: 14, lineHeight: 20, fontFamily: "Inter_400Regular" },
  title: {
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.4,
    fontFamily: "Newsreader_400Regular",
    marginTop: 2,
  },
  line: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "Inter_400Regular",
    marginTop: 6,
  },
  links: { flexDirection: "row", flexWrap: "wrap", columnGap: 26 },
  link: { minHeight: 44, justifyContent: "center" },
  linkText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  small: { fontSize: 13, lineHeight: 19, fontFamily: "Inter_400Regular" },
  ages: { marginTop: 4 },
  age: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    paddingVertical: 11,
  },
  ageText: { fontSize: 16, lineHeight: 22, fontFamily: "Inter_400Regular" },
  ageNumber: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: "Inter_600SemiBold",
    fontVariant: ["tabular-nums"],
  },
});
