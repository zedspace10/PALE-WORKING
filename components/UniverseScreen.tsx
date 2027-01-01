import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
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
import { onNotesChanged } from "@/constants/notesChanged";
import { NOTES_STORAGE_KEY, parseNotes, type Note } from "@/constants/notes";
import { calmTypography, tabBarHeight } from "@/constants/ui";
import { goBackOr } from "@/hooks/useGoBack";
import { useShiftMusic } from "@/hooks/useShiftMusic";

/** If the universe has not appeared by now it is not going to. */
const GIVE_UP_MS = 15000;

/** How long after NOURI opens the universe starts getting ready behind Home. */
const GET_READY_MS = 1500;

interface Props {
  /** A note to ride along with, when it is opened for one. */
  follow?: string | null;
  /** Whether it is what the person is looking at. Until then it gets ready, and rests. */
  active: boolean;
}

/**
 * The whole universe in 3D, to fly around by hand, with your latest note on its way through it.
 * It is the Universe tab. Opened with a note to follow, it is a screen of its own instead.
 */
export function UniverseScreen({ follow = null, active }: Props) {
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
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(active);
  const [times, setTimes] = useState(0);
  const cover = useRef(new Animated.Value(1)).current;

  const readNotes = useCallback(() => {
    AsyncStorage.getItem(NOTES_STORAGE_KEY)
      .then((raw) => setNotes(parseNotes(raw)))
      .catch(() => setNotes((was) => was ?? []));
  }, []);
  useEffect(() => {
    readNotes();
    arrivalsSeen().then(setSeen);
    // Not while the person is watching their note leave.
    let id: ReturnType<typeof setTimeout>;
    const stop = onNotesChanged(() => {
      clearTimeout(id);
      id = setTimeout(readNotes, GET_READY_MS * 2);
    });
    return () => {
      clearTimeout(id);
      stop();
    };
  }, [readNotes]);
  // Going straight there from sending one, it should be there already.
  useEffect(() => {
    if (active) readNotes();
  }, [active, readNotes]);

  useEffect(() => {
    if (!active) return;
    setOpen(true);
    startMusic();
    return stopMusic;
  }, [active, startMusic, stopMusic]);

  useEffect(() => {
    const id = setTimeout(() => setOpen(true), GET_READY_MS);
    return () => clearTimeout(id);
  }, []);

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
        duration: 600,
        delay: 100,
        useNativeDriver: true,
      }).start();
      return;
    }
    if (!active || flat) return;
    const id = setTimeout(giveUp, GIVE_UP_MS);
    return () => clearTimeout(id);
  }, [active, cover, flat, giveUp, ready]);

  // A note sent or let go since it opened is only known to a fresh one.
  const which = `${times} ${notes?.map((n) => n.id).join(" ") ?? ""}`;
  useEffect(() => {
    setReady(false);
    cover.setValue(1);
  }, [cover, which]);
  // Out of sight, the phone may take its memory back. It opens again when it is next wanted.
  const lost = useCallback(() => {
    setTimes((n) => n + 1);
    if (!active) setOpen(false);
  }, [active]);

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

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {open && notes && seen ? (
        <UniverseView
          key={which}
          notes={notes}
          follow={follow ?? null}
          seen={seen}
          paused={!active}
          top={top}
          bottom={bottom}
          onMessage={heard}
          onFailed={giveUp}
          onLost={lost}
        />
      ) : null}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: colors.background, opacity: cover },
        ]}
      >
        <StarField
          count={60}
          containerOpacity={0.55}
          paused={ready || !active}
        />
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
