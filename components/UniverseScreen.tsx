import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CalmPressable } from "@/components/CalmPressable";
import { StarField } from "@/components/StarField";
import { UniverseView } from "@/components/UniverseView";
import { useColors } from "@/hooks/useColors";
import { arrivalsSeen, markArrivalSeen } from "@/constants/arrivals";
import { NOTES_STORAGE_KEY, parseNotes, type Note } from "@/constants/notes";
import { calmTypography, tabBarHeight } from "@/constants/ui";
import { goBackOr } from "@/hooks/useGoBack";
import { useShiftMusic } from "@/hooks/useShiftMusic";

/** If the universe has not appeared by now it is not going to. */
const GIVE_UP_MS = 15000;

/**
 * The whole universe in 3D, to fly around by hand, with your latest note on its way through it.
 * It is the Universe tab. Opened with a note to follow, it is a screen of its own instead.
 */
export function UniverseScreen({ follow = null }: { follow?: string | null }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const music = useShiftMusic();
  const { start: startMusic, stop: stopMusic } = music;
  const top = Platform.OS === "web" ? 40 : insets.top;
  // As a tab, its controls sit above the tab bar.
  const bottom = follow ? insets.bottom : tabBarHeight(insets.bottom);
  const [notes, setNotes] = useState<Note[] | null>(null);
  // Which arrivals have been watched, as it was when this opened.
  const [seen, setSeen] = useState<string[] | null>(null);
  const [flat, setFlat] = useState(false);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const cover = useRef(new Animated.Value(1)).current;

  useFocusEffect(
    useCallback(() => {
      let live = true;
      AsyncStorage.getItem(NOTES_STORAGE_KEY)
        .then((raw) => live && setNotes(parseNotes(raw)))
        .catch(() => live && setNotes((was) => was ?? []));
      arrivalsSeen().then((ids) => live && setSeen((was) => was ?? ids));
      setPaused(false);
      startMusic();
      return () => {
        live = false;
        setPaused(true);
        stopMusic();
      };
    }, [startMusic, stopMusic]),
  );

  // A phone that cannot show it in 3D is offered the same journey as pictures. There
  // are no pictures of a note, so that goes back to Notes, where its distance is.
  const giveUp = useCallback(() => {
    if (follow) goBackOr(router, "/(tabs)/notes");
    else setFlat(true);
  }, [follow, router]);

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
    if (paused || flat) return;
    const id = setTimeout(giveUp, GIVE_UP_MS);
    return () => clearTimeout(id);
  }, [cover, flat, giveUp, paused, ready]);

  const heard = useCallback(
    (message: string) => {
      if (message === "ready") setReady(true);
      if (message === "no-3d") giveUp();
      // The note it was following has got there, in front of them.
      if (message === "arrived" && follow) {
        markArrivalSeen(follow);
        if (Platform.OS !== "web" && !seen?.includes(follow))
          Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Success,
          ).catch(() => undefined);
      }
      if (message === "fall-in") router.push("/black-hole");
      if (message.startsWith("follow:"))
        router.push({
          pathname: "/follow",
          params: { note: message.slice(7) },
        });
    },
    [router, giveUp, follow, seen],
  );

  if (flat) {
    return (
      <View
        style={[
          styles.container,
          styles.flat,
          { backgroundColor: colors.background },
        ]}
      >
        <StarField count={80} containerOpacity={0.55} />
        <Text style={[styles.flatText, { color: colors.foreground }]}>
          The 3D universe could not open on this phone.
        </Text>
        <CalmPressable
          onPress={() => router.push("/wander")}
          accessibilityRole="button"
          style={[styles.flatButton, { borderColor: colors.primary }]}
        >
          <Text style={[styles.flatLabel, { color: colors.foreground }]}>
            See it in pictures
          </Text>
        </CalmPressable>
      </View>
    );
  }

  // A note sent since it opened is only known to a fresh one.
  const latest = notes?.reduce((max, n) => Math.max(max, n.sentAt), 0) ?? 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {notes && seen ? (
        <UniverseView
          key={latest}
          notes={notes}
          follow={follow ?? null}
          seen={seen}
          paused={paused}
          top={top}
          bottom={bottom}
          onMessage={heard}
          onFailed={giveUp}
        />
      ) : null}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: colors.background, opacity: cover },
        ]}
      >
        <StarField count={60} containerOpacity={0.55} paused={ready} />
      </Animated.View>
      {follow ? (
        <TouchableOpacity
          onPress={() => goBackOr(router, "/(tabs)/notes")}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={[styles.corner, { top: top + 8, left: 16 }]}
        >
          <Feather name="arrow-left" size={22} color={colors.primary} />
        </TouchableOpacity>
      ) : null}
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
  flat: { alignItems: "center", justifyContent: "center", gap: 22 },
  flatText: {
    fontSize: 18,
    lineHeight: 27,
    fontFamily: "Marcellus_400Regular",
    textAlign: "center",
    maxWidth: 300,
  },
  flatButton: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 25,
    paddingHorizontal: 28,
    justifyContent: "center",
  },
  flatLabel: { ...calmTypography.button },
  corner: { position: "absolute", padding: 12 },
});
