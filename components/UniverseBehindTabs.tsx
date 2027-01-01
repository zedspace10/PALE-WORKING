import React, { useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { UniverseScreen } from "@/components/UniverseScreen";
import { tabBarHeight } from "@/constants/ui";

interface Props {
  /** The Universe tab is the one chosen. */
  chosen: boolean;
  /** Nothing else is open on top of the tabs. */
  inFront: boolean;
}

/**
 * The Universe tab. It is kept here beside the tabs rather than inside them, because a tab nobody
 * has opened yet is not on the screen at all, and the phone will not start the 3D view until it is.
 * Here it can get ready out of sight while the person is on Home, and appear the moment it is asked for.
 */
export function UniverseBehindTabs({ chosen, inFront }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // Nothing at all until the tabs themselves have been drawn once.
  const [drawn, setDrawn] = useState(false);
  useEffect(() => setDrawn(true), []);
  if (!drawn) return null;
  return (
    <View
      pointerEvents={chosen ? "box-none" : "none"}
      accessibilityElementsHidden={!chosen}
      importantForAccessibility={chosen ? "auto" : "no-hide-descendants"}
      aria-hidden={!chosen}
      style={[
        styles.window,
        { bottom: tabBarHeight(insets.bottom), opacity: chosen ? 1 : 0 },
      ]}
    >
      <View style={{ height }}>
        <UniverseScreen active={chosen && inFront} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  window: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    overflow: "hidden",
  },
});
