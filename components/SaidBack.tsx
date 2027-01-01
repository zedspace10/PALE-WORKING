import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { PeopleToTalkTo } from "@/components/PeopleToTalkTo";
import { useColors } from "@/hooks/useColors";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface Props {
  line: string;
  /** Offers people to talk to underneath; "open" shows them straight away. */
  people?: "offer" | "open";
  /** Just written: it arrives a moment after the words it answers. */
  fresh?: boolean;
}

/** NOURI's reply under a diary entry, beside the white dot that marks where you are. */
export function SaidBack({ line, people, fresh = false }: Props) {
  const colors = useColors();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(people === "open");
  const shown = useRef(new Animated.Value(fresh ? 0 : 1)).current;
  useEffect(() => {
    if (!fresh) return;
    if (reduceMotion || people === "open") {
      shown.setValue(1);
      return;
    }
    Animated.timing(shown, {
      toValue: 1,
      duration: 1100,
      delay: 700,
      useNativeDriver: true,
    }).start();
  }, [fresh, people, reduceMotion, shown]);

  return (
    <Animated.View style={[styles.row, { opacity: shown }]}>
      <View style={styles.halo}>
        <View style={styles.dot} />
      </View>
      <View style={styles.words}>
        <Text
          accessibilityLiveRegion={fresh ? "polite" : "none"}
          style={[
            styles.line,
            {
              color:
                people === "open" ? colors.foreground : colors.mutedForeground,
            },
          ]}
        >
          {line}
        </Text>
        {open ? (
          <PeopleToTalkTo />
        ) : people ? (
          <TouchableOpacity
            onPress={() => setOpen(true)}
            accessibilityRole="button"
            style={styles.offer}
          >
            <Text style={[styles.offerText, { color: colors.primary }]}>
              Talk to someone
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 12 },
  halo: {
    width: 18,
    height: 18,
    borderRadius: 9,
    marginTop: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#FFFFFF" },
  words: { flex: 1, gap: 6 },
  line: { fontSize: 17, lineHeight: 25, fontFamily: "Jost_400Regular" },
  offer: { minHeight: 44, justifyContent: "center" },
  offerText: { fontSize: 16, fontFamily: "Jost_500Medium" },
});
