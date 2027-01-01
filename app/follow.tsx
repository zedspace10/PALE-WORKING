import { Redirect, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useState } from "react";

import { UniverseScreen } from "@/components/UniverseScreen";

/** Riding along with one of your notes. */
export default function FollowScreen() {
  const { note } = useLocalSearchParams<{ note?: string }>();
  const [active, setActive] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setActive(true);
      return () => setActive(false);
    }, []),
  );
  return note ? (
    <UniverseScreen follow={note} active={active} />
  ) : (
    <Redirect href="/(tabs)/notes" />
  );
}
