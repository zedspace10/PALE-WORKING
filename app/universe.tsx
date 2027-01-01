import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { StarField } from "@/components/StarField";
import { UniverseView } from "@/components/UniverseView";
import { useColors } from "@/hooks/useColors";
import { goBackOr } from "@/hooks/useGoBack";
import { useShiftMusic } from "@/hooks/useShiftMusic";

/** If the universe has not appeared by now it is not going to. */
const GIVE_UP_MS = 15000;

/** The whole universe in 3D, to fly around by hand. */
export default function UniverseScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const music = useShiftMusic();
  const { start: startMusic, stop: stopMusic } = music;
  const top = Platform.OS === "web" ? 40 : insets.top;
  const bottom = Platform.OS === "web" ? 10 : insets.bottom;
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const cover = useRef(new Animated.Value(1)).current;

  useFocusEffect(
    useCallback(() => {
      setPaused(false);
      startMusic();
      return () => {
        setPaused(true);
        stopMusic();
      };
    }, [startMusic, stopMusic]),
  );

  // A phone that cannot show it in 3D gets the same journey as pictures.
  const showPictures = useCallback(() => router.replace("/wander"), [router]);

  useEffect(() => {
    if (ready) {
      Animated.timing(cover, {
        toValue: 0,
        duration: 900,
        delay: 250,
        useNativeDriver: true,
      }).start();
      return;
    }
    const id = setTimeout(showPictures, GIVE_UP_MS);
    return () => clearTimeout(id);
  }, [cover, ready, showPictures]);

  const heard = useCallback(
    (message: string) => {
      if (message === "ready") setReady(true);
      if (message === "no-3d") showPictures();
      if (message === "fall-in") router.push("/black-hole");
    },
    [router, showPictures],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <UniverseView
        paused={paused}
        top={top}
        bottom={bottom}
        onMessage={heard}
        onFailed={showPictures}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: colors.background, opacity: cover },
        ]}
      >
        <StarField count={60} containerOpacity={0.55} paused={ready} />
      </Animated.View>
      <TouchableOpacity
        onPress={() => goBackOr(router, "/(tabs)/shift")}
        accessibilityRole="button"
        accessibilityLabel="Back to Shift"
        style={[styles.corner, { top: top + 8, left: 16 }]}
      >
        <Feather name="arrow-left" size={22} color={colors.primary} />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={music.toggleSound}
        accessibilityRole="button"
        accessibilityLabel={
          music.soundOn ? "Turn the music off" : "Turn the music on"
        }
        style={[styles.corner, { top: top + 8, right: 16 }]}
      >
        <Feather
          name={music.soundOn ? "volume-2" : "volume-x"}
          size={20}
          color={colors.primary + (music.soundOn ? "CC" : "88")}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: "hidden" },
  corner: { position: "absolute", padding: 12 },
});
