import React, { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

import { diary } from "@/components/diary/styles";
import { useColors } from "@/hooks/useColors";

interface Props {
  id: string;
  ask: string;
  onLetGo: () => void;
}

/** Letting a page go asks once, in place. */
export function LetGo({ id, ask, onLetGo }: Props) {
  const colors = useColors();
  const [asking, setAsking] = useState(false);
  useEffect(() => setAsking(false), [id]);

  const link = (label: string, onPress: () => void, color: string) => (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      style={diary.tap}
    >
      <Text style={[diary.link, { color }]}>{label}</Text>
    </TouchableOpacity>
  );

  if (!asking)
    return link("Let it go", () => setAsking(true), colors.mutedForeground);
  return (
    <View style={{ width: "100%", marginTop: 8 }}>
      <Text style={[diary.body, { color: colors.foreground }]}>{ask}</Text>
      <View style={diary.row}>
        {link("Yes, let it go", onLetGo, colors.foreground)}
        {link("No, keep it", () => setAsking(false), colors.primary)}
      </View>
    </View>
  );
}
