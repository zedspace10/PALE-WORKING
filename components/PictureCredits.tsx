import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import {
  allPictureCredits,
  ILLUSTRATION_NOTE,
} from "@/constants/pictureCredits";
import { useColors } from "@/hooks/useColors";

/** At the foot of the You tab: who took each real photograph in Nouri, and where the rest come from. */
export function PictureCredits() {
  const colors = useColors();
  const [open, setOpen] = useState(false);
  const credits = allPictureCredits();
  return (
    <View style={styles.wrap}>
      <TouchableOpacity
        onPress={() => setOpen((was) => !was)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.link}
      >
        <Text style={[styles.heading, { color: colors.mutedForeground }]}>
          Picture credits
        </Text>
      </TouchableOpacity>
      {open ? (
        <>
          {credits.map((c) => (
            <Text
              key={c.title}
              style={[styles.line, { color: colors.mutedForeground }]}
            >
              {c.title}. {c.credit}. {c.source}. {c.licence}
              {c.licence === "Public domain" ? "." : ", cropped."}
            </Text>
          ))}
          <Text style={[styles.line, { color: colors.mutedForeground }]}>
            {ILLUSTRATION_NOTE}
          </Text>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  link: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  heading: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: "Inter_400Regular",
    textDecorationLine: "underline",
  },
  line: { fontSize: 12, lineHeight: 17, fontFamily: "Inter_400Regular" },
});
