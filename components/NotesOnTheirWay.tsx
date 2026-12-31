import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import {
  destinationOf,
  noteWhereabouts,
  NOTES_STORAGE_KEY,
  parseNotes,
  type Note,
} from "@/constants/notes";
import { useColors } from "@/hooks/useColors";

const SHOWN = 3;

/** The latest notes they have sent, and where each one's light has got to. */
export function NotesOnTheirWay() {
  const colors = useColors();
  const router = useRouter();
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [now, setNow] = useState(Date.now());

  useFocusEffect(
    useCallback(() => {
      let here = true;
      AsyncStorage.getItem(NOTES_STORAGE_KEY)
        .then((raw) => here && setNotes(parseNotes(raw)))
        .catch(() => here && setNotes([]));
      setNow(Date.now());
      const id = setInterval(() => setNow(Date.now()), 1000);
      return () => {
        here = false;
        clearInterval(id);
      };
    }, []),
  );

  if (!notes) return null;
  const latest = [...notes].sort((a, b) => b.sentAt - a.sentAt);

  return (
    <View style={styles.wrap}>
      <Text style={[styles.heading, { color: colors.foreground }]}>
        Your notes
      </Text>
      {latest.slice(0, SHOWN).map((note) => (
        <TouchableOpacity
          key={note.id}
          accessibilityRole="button"
          accessibilityHint="Opens this note"
          onPress={() =>
            router.navigate({
              pathname: "/(tabs)/notes",
              params: { note: note.id, opened: String(Date.now()) },
            })
          }
          style={[styles.note, { borderColor: colors.border }]}
        >
          <Text
            numberOfLines={1}
            style={[styles.text, { color: colors.foreground }]}
          >
            {note.text}
          </Text>
          <Text style={[styles.meta, { color: colors.mutedForeground }]}>
            To {destinationOf(note).name}. {noteWhereabouts(note, now)}
          </Text>
        </TouchableOpacity>
      ))}
      {latest.length === 0 ? (
        <Text style={[styles.empty, { color: colors.mutedForeground }]}>
          Send a few words to a star, and you can follow them from here.
        </Text>
      ) : null}
      <TouchableOpacity
        accessibilityRole="button"
        onPress={() => router.navigate("/(tabs)/notes")}
        style={styles.link}
      >
        <Text style={[styles.linkText, { color: colors.primary }]}>
          {latest.length > SHOWN
            ? `See all ${latest.length}`
            : latest.length
              ? "Send another"
              : "Send a note"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 30 },
  heading: {
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.2,
    fontFamily: "Newsreader_400Regular",
    marginBottom: 4,
  },
  note: { borderBottomWidth: 1, paddingVertical: 14, minHeight: 44, gap: 3 },
  text: { fontSize: 16, lineHeight: 23, fontFamily: "Inter_500Medium" },
  meta: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
    fontVariant: ["tabular-nums"],
  },
  empty: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
  link: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start" },
  linkText: { fontSize: 15, fontFamily: "Inter_500Medium" },
});
