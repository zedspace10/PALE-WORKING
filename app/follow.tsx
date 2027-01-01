import { Redirect, useLocalSearchParams } from "expo-router";
import React from "react";

import { UniverseScreen } from "@/components/UniverseScreen";

/** Riding along with one of your notes. */
export default function FollowScreen() {
  const { note } = useLocalSearchParams<{ note?: string }>();
  return note ? (
    <UniverseScreen follow={note} />
  ) : (
    <Redirect href="/(tabs)/notes" />
  );
}
