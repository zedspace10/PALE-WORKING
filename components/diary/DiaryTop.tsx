import { Feather } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

import { diary } from "@/components/diary/styles";
import { useColors } from "@/hooks/useColors";

interface Props {
  onBack: () => void;
  backLabel?: string;
  /** Turning to the page before or after this one; left out where there are no pages to turn. */
  onEarlier?: () => void;
  onLater?: () => void;
  turns?: boolean;
}

/** The way back to the diary, and the corners of the page to turn. */
export function DiaryTop({
  onBack,
  backLabel = "Back to your diary",
  onEarlier,
  onLater,
  turns,
}: Props) {
  const colors = useColors();
  const turn = (label: string, onPress?: () => void) => (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} page`}
      accessibilityState={{ disabled: !onPress }}
      style={[diary.tap, { opacity: onPress ? 1 : 0.35 }]}
    >
      <Text style={[diary.small, { color: colors.mutedForeground }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
  return (
    <View style={diary.top}>
      <TouchableOpacity
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={backLabel}
        style={diary.icon}
      >
        <Feather name="arrow-left" size={22} color={colors.primary} />
      </TouchableOpacity>
      {turns && (
        <View style={diary.turns}>
          {turn("Earlier", onEarlier)}
          {turn("Later", onLater)}
        </View>
      )}
    </View>
  );
}
