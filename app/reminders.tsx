import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { NightlyReminderToggle } from "@/components/NightlyReminderToggle";
import { NoteMilestonesToggle } from "@/components/NoteMilestonesToggle";
import { NotifyToggle } from "@/components/NotifyToggle";
import { StarField } from "@/components/StarField";
import { ThisWeekToggle } from "@/components/ThisWeekToggle";
import {
  areBirthdayRemindersOn,
  setBirthdayReminders,
} from "@/constants/birthdayReminders";
import { useBirthday } from "@/hooks/useBirthday";
import { useColors } from "@/hooks/useColors";
import { useGoBack } from "@/hooks/useGoBack";

/** Everything NOURI can tell you about, each with its own switch, in one place. */
export default function RemindersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const goBack = useGoBack("/(tabs)/you");
  const { birthday } = useBirthday();
  const top = Platform.OS === "web" ? 20 : insets.top;
  const bottom = Platform.OS === "web" ? 20 : insets.bottom;
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StarField count={50} containerOpacity={0.3} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: top + 68, paddingBottom: bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text
          accessibilityRole="header"
          style={[styles.title, { color: colors.foreground }]}
        >
          Reminders
        </Text>
        <Text style={[styles.line, { color: colors.mutedForeground }]}>
          NOURI only tells you about the things you switch on here.
        </Text>
        <NightlyReminderToggle />
        <ThisWeekToggle />
        {birthday ? (
          <NotifyToggle
            title="Planet birthdays"
            subtitle="On the day you have a birthday on another planet"
            isOn={areBirthdayRemindersOn}
            setOn={setBirthdayReminders}
          />
        ) : null}
        <NoteMilestonesToggle />
      </ScrollView>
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
    paddingHorizontal: 24,
    gap: 14,
  },
  back: {
    position: "absolute",
    left: 16,
    padding: 11,
    borderRadius: 22,
    backgroundColor: "rgba(5,7,12,0.85)",
  },
  title: { fontSize: 36, lineHeight: 42, fontFamily: "YsabeauOffice_700Bold" },
  line: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "YsabeauOffice_500Medium",
    marginTop: -8,
    marginBottom: 10,
  },
});
