import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { DiaryTop } from "@/components/diary/DiaryTop";
import { diary } from "@/components/diary/styles";
import { SolidButton } from "@/components/SolidButton";
import {
  dayOf,
  KEPT_LINE,
  MAX_JOURNAL_ENTRY,
  weekdayOf,
} from "@/constants/journal";
import { useColors } from "@/hooks/useColors";

/** How much of the screen the keyboard covers, so the page can end just above it. */
function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (Platform.OS !== "ios") return;
    const change = Keyboard.addListener("keyboardWillChangeFrame", (e) => {
      Keyboard.scheduleLayoutAnimation(e);
      setHeight(
        Math.max(0, Dimensions.get("window").height - e.endCoordinates.screenY),
      );
    });
    const hide = Keyboard.addListener("keyboardWillHide", (e) => {
      Keyboard.scheduleLayoutAnimation(e);
      setHeight(0);
    });
    return () => {
      change.remove();
      hide.remove();
    };
  }, []);
  return height;
}

interface Props {
  at: number;
  now: number;
  words: string;
  onWords: (words: string) => void;
  /** An older page, opened again. */
  older: boolean;
  topPad: number;
  bottomPad: number;
  onKeep: () => void;
  onSend: () => void;
  onLeave: () => void;
}

/** One page, and nothing else on the screen while it is being written. */
export function WritingPage({
  at,
  now,
  words,
  onWords,
  older,
  topPad,
  bottomPad,
  onKeep,
  onSend,
  onLeave,
}: Props) {
  const colors = useColors();
  const keyboard = useKeyboardHeight();
  const empty = !words.trim();
  return (
    <View
      style={[
        diary.fill,
        diary.column,
        {
          paddingTop: topPad,
          paddingBottom: keyboard ? keyboard + 8 : bottomPad,
        },
      ]}
    >
      <DiaryTop
        onBack={onLeave}
        backLabel={older ? "Back to this page" : undefined}
      />
      <Text style={[diary.weekday, { color: colors.mutedForeground }]}>
        {weekdayOf(at)} {dayOf(at, now)}
      </Text>
      <TextInput
        value={words}
        onChangeText={onWords}
        autoFocus
        multiline
        maxLength={MAX_JOURNAL_ENTRY}
        textAlignVertical="top"
        placeholder="How was today? What is on your mind?"
        placeholderTextColor={colors.mutedForeground + "99"}
        selectionColor={colors.primary}
        keyboardAppearance="dark"
        accessibilityLabel={older ? "This page" : "Today's page"}
        style={[
          diary.words,
          styles.page,
          // No outline around the page in a browser; the cursor is enough.
          Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null,
          { color: colors.foreground },
        ]}
      />
      <View style={[diary.row, styles.bar]}>
        {empty ? (
          <Text
            style={[
              diary.small,
              styles.kept,
              { color: colors.mutedForeground },
            ]}
          >
            {KEPT_LINE}
          </Text>
        ) : (
          <>
            <SolidButton
              label="Keep it"
              onPress={onKeep}
              accessibilityHint="Saves it in your diary, on this phone only"
            />
            <TouchableOpacity
              onPress={onSend}
              accessibilityRole="button"
              accessibilityHint="Choose where it travels"
              style={diary.tap}
            >
              <Text style={[diary.link, { color: colors.foreground }]}>
                Send it to the stars
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingHorizontal: 0,
    paddingTop: 8,
    paddingBottom: 8,
  },
  bar: { paddingTop: 10, minHeight: 58 },
  kept: { flex: 1 },
});
