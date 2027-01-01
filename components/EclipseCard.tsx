import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { eclipseNotice } from "@/constants/eclipses";
import type { Coordinates } from "@/constants/location";
import { calmSurface } from "@/constants/ui";
import { useColors } from "@/hooks/useColors";

interface Props {
  where: Coordinates | null;
  now: Date;
}

/** On Home, only in the week before an eclipse that can be seen from here. */
export function EclipseCard({ where, now }: Props) {
  const colors = useColors();
  const minute = Math.floor(now.getTime() / 60_000);
  const notice = useMemo(
    () => eclipseNotice(where, new Date(minute * 60_000)),
    [where, minute],
  );
  if (!notice) return null;
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.primary + "66" },
      ]}
    >
      <Text style={[styles.label, { color: colors.primary }]}>Eclipse</Text>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: colors.foreground }]}
      >
        {notice.title}
      </Text>
      <Text style={[styles.line, { color: colors.foreground }]}>
        {notice.line}
      </Text>
      <Text style={[styles.safety, { color: colors.mutedForeground }]}>
        {notice.safety}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...calmSurface, padding: 20, gap: 6 },
  label: { fontSize: 14, fontFamily: "YsabeauOffice_600SemiBold" },
  title: { fontSize: 22, lineHeight: 28, fontFamily: "YsabeauOffice_700Bold" },
  line: { fontSize: 16, lineHeight: 24, fontFamily: "YsabeauOffice_500Medium" },
  safety: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: "YsabeauOffice_500Medium",
    marginTop: 4,
  },
});
