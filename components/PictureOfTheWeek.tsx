import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { CalmPressable } from "@/components/CalmPressable";
import type { ThisWeek } from "@/constants/thisWeek";
import { calmSurface } from "@/constants/ui";
import { useColors } from "@/hooks/useColors";

/** On Home: this week's picture from a space telescope, with its title over it. */
export function PictureOfTheWeek({
  pin,
  onPress,
}: {
  pin: ThisWeek;
  onPress: () => void;
}) {
  const colors = useColors();
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <CalmPressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Picture of the week: ${pin.title}. ${pin.object}, ${pin.distance}.`}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {pin.image && !imageFailed ? (
        <>
          {/* The frame ignores the card's padding. An image sized straight from the card does not. */}
          <View style={StyleSheet.absoluteFill}>
            <Image
              source={{ uri: pin.image.src }}
              style={styles.image}
              resizeMode="cover"
              onError={() => setImageFailed(true)}
              accessible={false}
            />
          </View>
          <LinearGradient
            colors={["rgba(5,7,12,0.9)", "rgba(5,7,12,0.55)", "rgba(5,7,12,0)"]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </>
      ) : null}
      <View style={styles.copy}>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          Picture of the week
        </Text>
        <Text
          style={[styles.title, { color: colors.foreground }]}
          numberOfLines={2}
        >
          {pin.title}
        </Text>
      </View>
    </CalmPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    ...calmSurface,
    minHeight: 112,
    padding: 20,
    justifyContent: "center",
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  copy: { maxWidth: "74%", gap: 3 },
  label: {
    fontSize: 14,
    lineHeight: 19,
    fontFamily: "YsabeauOffice_600SemiBold",
  },
  title: { fontSize: 20, lineHeight: 26, fontFamily: "YsabeauOffice_700Bold" },
});
