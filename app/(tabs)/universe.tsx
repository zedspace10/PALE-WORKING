import React from "react";
import { View } from "react-native";

import { useColors } from "@/hooks/useColors";

/** The place the universe shows through. The universe itself is in UniverseBehindTabs. */
export default function UniverseTab() {
  const colors = useColors();
  return <View style={{ flex: 1, backgroundColor: colors.background }} />;
}
