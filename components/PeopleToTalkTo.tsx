import React from "react";
import {
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { DANGER_LINE, HELP_PLACES } from "@/constants/diaryReplies";
import { useColors } from "@/hooks/useColors";

/** Real people to talk to, one tap away. */
export function PeopleToTalkTo() {
  const colors = useColors();
  return (
    <View style={styles.wrap}>
      {HELP_PLACES.map((p) => (
        <TouchableOpacity
          key={p.url}
          onPress={() => Linking.openURL(p.url).catch(() => undefined)}
          accessibilityRole="link"
          style={styles.place}
        >
          <Text style={[styles.name, { color: colors.primary }]}>{p.name}</Text>
          <Text style={[styles.how, { color: colors.mutedForeground }]}>
            {p.how}
          </Text>
        </TouchableOpacity>
      ))}
      <Text style={[styles.how, { color: colors.foreground }]}>
        {DANGER_LINE}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  place: { minHeight: 52, justifyContent: "center" },
  name: { fontSize: 18, lineHeight: 25, fontFamily: "Jost_500Medium" },
  how: { fontSize: 16, lineHeight: 23, fontFamily: "Jost_400Regular" },
});
