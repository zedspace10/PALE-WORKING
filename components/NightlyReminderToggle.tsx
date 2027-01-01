import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";

import {
  areNotificationsEnabled,
  setNotificationsEnabled,
} from "@/constants/notifications";
import { LOCATION_CACHE_KEY, parseCachedLocation } from "@/constants/location";
import { useColors } from "@/hooks/useColors";

export function NightlyReminderToggle() {
  const colors = useColors();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const enabled = await areNotificationsEnabled();
      if (!alive) return;
      setOn(enabled);
      if (enabled) setNote(await locationNote());
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function locationNote(): Promise<string | null> {
    try {
      const raw = await AsyncStorage.getItem(LOCATION_CACHE_KEY);
      return parseCachedLocation(raw, Date.now()).ok
        ? null
        : "Open The Observatory on Home and tap See where to look once, so NOURI knows when it gets dark where you are.";
    } catch {
      return "NOURI could not read your saved location. Open The Observatory on Home, tap See where to look, and try again.";
    }
  }

  async function handleToggle(next: boolean) {
    setBusy(true);
    setNote(null);
    try {
      const reached = await setNotificationsEnabled(next);
      setOn(reached);
      if (next && !reached) {
        setNote(
          "Notifications for NOURI are turned off in your phone's settings.",
        );
      } else if (reached) {
        setNote(await locationNote());
      }
    } catch {
      setOn(await areNotificationsEnabled());
      setNote(
        "The reminder could not be updated. Check your settings and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  const body = (
    <>
      <View style={styles.row}>
        <View style={styles.labels}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            The Observatory
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            A new story each evening, as it gets properly dark
          </Text>
        </View>
        <Switch
          value={on}
          onValueChange={handleToggle}
          disabled={busy}
          trackColor={{ false: colors.border, true: colors.primary + "55" }}
          thumbColor={on ? colors.primary : undefined}
        />
      </View>

      {note && (
        <Text style={[styles.note, { color: colors.mutedForeground }]}>
          {note}
        </Text>
      )}
    </>
  );

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  labels: { flex: 1, gap: 4 },
  title: {
    fontSize: 16,
    fontFamily: "YsabeauOffice_700Bold",
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "YsabeauOffice_500Medium",
    lineHeight: 20,
  },
  note: {
    fontSize: 14,
    fontFamily: "YsabeauOffice_500Medium",
    lineHeight: 21,
  },
});
