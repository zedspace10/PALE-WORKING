import { Feather } from "@expo/vector-icons";
import { useEventListener } from "expo";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CalmPressable } from "@/components/CalmPressable";
import {
  BLACK_HOLE_TRACK_SECONDS,
  END_LINE,
  END_TITLE,
  FILM_LINES,
  lineIndexAt,
} from "@/constants/blackHole";
import { calmSpace, calmTypography } from "@/constants/ui";
import { goBackOr } from "@/hooks/useGoBack";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useShiftMusic } from "@/hooks/useShiftMusic";

const FILM = require("@/assets/video/black-hole.mp4");
const TRACK: number = require("@/assets/audio/black-hole.m4a");
const STILLS = {
  black: require("@/assets/images/shift/black-hole.jpg"),
  white: require("@/assets/images/shift/white-hole.jpg"),
};

/** Into a black hole and out of a white one. A film, so the phone has nothing to work out. */
export default function BlackHoleScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const still = useReducedMotion();
  const topPad = Platform.OS === "web" ? 40 : insets.top;
  const bottomPad = Platform.OS === "web" ? 20 : insets.bottom;
  const music = useShiftMusic(TRACK, BLACK_HOLE_TRACK_SECONDS);
  const { start: startMusic, stop: stopMusic } = music;

  const player = useVideoPlayer(FILM, (p) => {
    p.muted = true;
    p.loop = false;
    p.audioMixingMode = "mixWithOthers";
    p.timeUpdateEventInterval = 0.2;
  });

  const [line, setLine] = useState(-1);
  const [ended, setEnded] = useState(false);
  // The film could not be played: tell it with the pictures instead.
  const [failed, setFailed] = useState(false);
  const pictures = still || failed;
  const [step, setStep] = useState(0);
  const lineOpacity = useRef(new Animated.Value(0)).current;
  const endOpacity = useRef(new Animated.Value(0)).current;
  const begun = useRef(false);
  const endedRef = useRef(false);

  const begin = useCallback(() => {
    if (begun.current) return;
    begun.current = true;
    try {
      player.play();
    } catch {
      setFailed(true);
    }
    startMusic();
  }, [player, startMusic]);

  useEventListener(player, "statusChange", ({ status }) => {
    if (still) return;
    if (status === "readyToPlay") begin();
    if (status === "error") setFailed(true);
  });
  useEventListener(player, "timeUpdate", ({ currentTime }) => {
    setLine(lineIndexAt(currentTime));
  });
  useEventListener(player, "playToEnd", () => {
    endedRef.current = true;
    setEnded(true);
  });

  useEffect(() => {
    if (still) startMusic();
    else if (player.status === "readyToPlay") begin();
    return () => stopMusic();
  }, [begin, player, startMusic, still, stopMusic]);

  // Coming back to the app carries on from the same place.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && begun.current && !endedRef.current)
        player.play();
    });
    return () => sub.remove();
  }, [player]);

  // Hold on to the words while they fade, so they do not vanish first.
  const [shown, setShown] = useState(-1);
  useEffect(() => {
    if (line >= 0) setShown(line);
    Animated.timing(lineOpacity, {
      toValue: line >= 0 ? 1 : 0,
      duration: 1100,
      useNativeDriver: true,
    }).start();
  }, [line, lineOpacity]);

  useEffect(() => {
    Animated.timing(endOpacity, {
      toValue: ended ? 1 : 0,
      duration: ended && !still ? 1400 : 0,
      useNativeDriver: true,
    }).start();
  }, [ended, endOpacity, still]);

  const leave = () => goBackOr(router, "/(tabs)/universe");

  const again = () => {
    setEnded(false);
    endedRef.current = false;
    if (pictures) {
      setStep(0);
      return;
    }
    setLine(-1);
    player.currentTime = 0;
    player.play();
    startMusic();
  };

  const words = pictures ? FILM_LINES[step]?.text : FILM_LINES[shown]?.text;

  return (
    <View style={styles.container}>
      {pictures ? (
        <Image
          source={step < 2 ? STILLS.black : STILLS.white}
          style={styles.fill}
          resizeMode="cover"
          accessible={false}
        />
      ) : (
        <VideoView
          player={player}
          style={styles.fill}
          contentFit="cover"
          nativeControls={false}
          allowsPictureInPicture={false}
          pointerEvents="none"
        />
      )}
      <LinearGradient
        pointerEvents="none"
        colors={
          ended
            ? ["rgba(0,0,0,0)", "rgba(0,0,0,0.86)", "rgba(0,0,0,0.92)"]
            : ["rgba(0,0,0,0)", "rgba(0,0,0,0.62)"]
        }
        style={[styles.shade, ended && styles.shadeEnd]}
      />

      {!ended && words ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.words,
            {
              bottom: bottomPad + 96,
              opacity: pictures ? 1 : lineOpacity,
            },
          ]}
        >
          <Text accessibilityLiveRegion="polite" style={styles.line}>
            {words}
          </Text>
        </Animated.View>
      ) : null}

      {pictures && !ended ? (
        <View style={[styles.next, { bottom: bottomPad + 28 }]}>
          <CalmPressable
            onPress={() =>
              step + 1 < FILM_LINES.length ? setStep(step + 1) : setEnded(true)
            }
            accessibilityRole="button"
            style={styles.button}
          >
            <Text style={styles.buttonText}>Next</Text>
          </CalmPressable>
        </View>
      ) : null}

      {ended ? (
        <Animated.View
          style={[
            styles.end,
            { opacity: endOpacity, paddingBottom: bottomPad + 28 },
          ]}
        >
          <Text accessibilityRole="header" style={styles.endTitle}>
            {END_TITLE}
          </Text>
          <Text style={styles.endLine}>{END_LINE}</Text>
          <View style={styles.endRow}>
            <CalmPressable
              onPress={again}
              accessibilityRole="button"
              style={styles.button}
            >
              <Text style={styles.buttonText}>Fall in again</Text>
            </CalmPressable>
            <CalmPressable
              onPress={leave}
              accessibilityRole="button"
              style={styles.button}
            >
              <Text style={styles.buttonText}>Return</Text>
            </CalmPressable>
          </View>
        </Animated.View>
      ) : null}

      <TouchableOpacity
        onPress={leave}
        accessibilityRole="button"
        accessibilityLabel="Leave the black hole"
        style={[styles.corner, { top: topPad + 8, left: 24 }]}
      >
        <Feather name="arrow-left" size={22} color="#FFFFFF" />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={music.toggleSound}
        accessibilityRole="button"
        accessibilityLabel={
          music.soundOn ? "Turn the music off" : "Turn the music on"
        }
        style={[styles.corner, { top: topPad + 8, right: 24 }]}
      >
        <Feather
          name={music.soundOn ? "volume-2" : "volume-x"}
          size={20}
          color={music.soundOn ? "#FFFFFF" : "rgba(255,255,255,0.6)"}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000000" },
  fill: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  shade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "42%",
  },
  shadeEnd: { height: "46%" },
  words: {
    position: "absolute",
    alignSelf: "center",
    maxWidth: 480,
    paddingHorizontal: 40,
  },
  line: {
    color: "#FFFFFF",
    fontSize: 18,
    lineHeight: 28,
    fontFamily: "YsabeauOffice_500Medium",
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.7)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  next: { position: "absolute", alignSelf: "center" },
  end: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    paddingHorizontal: 36,
    gap: 10,
  },
  endTitle: {
    color: "#FFFFFF",
    fontSize: 28,
    lineHeight: 34,
    fontFamily: "YsabeauOffice_700Bold",
    textAlign: "center",
  },
  endLine: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "YsabeauOffice_500Medium",
    textAlign: "center",
    maxWidth: 420,
    marginBottom: 10,
  },
  button: {
    minHeight: calmSpace.touchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    borderRadius: 24,
    paddingHorizontal: 26,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  buttonText: { ...calmTypography.button, color: "#FFFFFF" },
  endRow: { flexDirection: "row", gap: 12 },
  corner: { position: "absolute", padding: 12 },
});
