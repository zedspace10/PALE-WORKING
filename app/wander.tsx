import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Easing,
  PanResponder,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  type GestureResponderEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CalmPressable } from "@/components/CalmPressable";
import { ShiftZoomScene } from "@/components/ShiftZoomScene";
import { StarField } from "@/components/StarField";
import { goBackOr } from "@/hooks/useGoBack";
import { calmSpace, calmTypography } from "@/constants/ui";
import {
  restingLevel,
  spotAt,
  WANDER_LEVELS,
  zoomAfterDrag,
  zoomAfterPinch,
  type Spot,
} from "@/constants/wander";
import { useColors } from "@/hooks/useColors";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useShiftMusic } from "@/hooks/useShiftMusic";

const TAP_MOVE = 8;
const TAP_MS = 350;

function fingersApart(e: GestureResponderEvent): number {
  const [a, b] = e.nativeEvent.touches;
  return a && b ? Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY) : 0;
}

/** Shift's universe with the person in charge: drag or pinch to travel, tap to ask what something is. */
export default function WanderScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const music = useShiftMusic();
  const { start: startMusic, stop: stopMusic } = music;
  const topPad = Platform.OS === "web" ? 40 : insets.top;
  const bottomPad = Platform.OS === "web" ? 20 : insets.bottom;

  // The picture has the room between the words and the card, so neither ever covers it.
  const small = width < 375 || height < 700;
  const above = topPad + 60 + (small ? 102 : 118);
  const below = bottomPad + 170;
  const room = Math.max(200, height - above - below);
  const size = Math.min(width * 0.96, room * (small ? 1.04 : 0.94), 620);
  const centre = { x: width / 2, y: above + room / 2 };

  const zoom = useRef(new Animated.Value(0)).current;
  const zoomNow = useRef(0);
  const words = useRef(new Animated.Value(1)).current;
  const [level, setLevel] = useState(0);
  // Which picture is nearest while moving, for the dots.
  const [passing, setPassing] = useState(0);
  const [resting, setResting] = useState(true);
  const [picked, setPicked] = useState<Spot | null>(null);

  useFocusEffect(
    useCallback(() => {
      startMusic();
      return () => stopMusic();
    }, [startMusic, stopMusic]),
  );

  useEffect(() => {
    const id = zoom.addListener(({ value }) => {
      zoomNow.current = value;
      setPassing(Math.round(value));
    });
    return () => zoom.removeListener(id);
  }, [zoom]);

  const showWords = useCallback(
    (on: boolean) => {
      Animated.timing(words, {
        toValue: on ? 1 : 0,
        duration: reduceMotion ? 0 : on ? 420 : 160,
        useNativeDriver: true,
      }).start();
    },
    [reduceMotion, words],
  );

  const travelTo = useCallback(
    (target: number) => {
      setPicked(null);
      const arrive = () => {
        zoomNow.current = target;
        setLevel(target);
        setResting(true);
        showWords(true);
      };
      if (reduceMotion) {
        zoom.setValue(target);
        arrive();
        return;
      }
      setResting(false);
      showWords(false);
      const far = Math.abs(target - zoomNow.current);
      Animated.timing(zoom, {
        toValue: target,
        duration: 420 + Math.min(4, far) * 900,
        easing:
          far > 0.7 ? Easing.inOut(Easing.cubic) : Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) arrive();
      });
    },
    [reduceMotion, showWords, zoom],
  );

  // Read by the gesture, which is made once.
  const now = useRef({ height, size, centre, level, resting, travelTo });
  now.current = { height, size, centre, level, resting, travelTo };

  const gesture = useMemo(() => {
    const g = { from: 0, first: 0, dy: 0, apart: 0, at: 0, moved: false };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        zoom.stopAnimation((value) => {
          zoomNow.current = value;
          g.from = value;
          g.first = value;
        });
        g.from = zoomNow.current;
        g.first = zoomNow.current;
        g.dy = 0;
        g.apart = 0;
        g.at = Date.now();
        g.moved = false;
      },
      onPanResponderMove: (e, s) => {
        const apart = fingersApart(e);
        if (!g.moved) {
          if (!apart && Math.hypot(s.dx, s.dy) < TAP_MOVE) return;
          g.moved = true;
          setResting(false);
          setPicked(null);
          showWords(false);
        }
        // Changing between one finger and two starts again from here, so nothing jumps.
        if (apart > 0 !== g.apart > 0) {
          g.from = zoomNow.current;
          g.dy = s.dy;
          g.apart = apart;
          return;
        }
        zoom.setValue(
          apart
            ? zoomAfterPinch(g.from, g.apart, apart)
            : zoomAfterDrag(g.from, s.dy - g.dy, now.current.height),
        );
      },
      onPanResponderRelease: (e, s) => {
        const { centre: c, size: d, level: l, resting: still } = now.current;
        if (!g.moved && Date.now() - g.at < TAP_MS && still) {
          const { pageX, pageY } = e.nativeEvent;
          setPicked(spotAt(l, pageX - c.x, pageY - c.y, d));
          return;
        }
        now.current.travelTo(
          restingLevel(zoomNow.current, g.first, g.apart ? 0 : s.vy),
        );
      },
      onPanResponderTerminate: () =>
        now.current.travelTo(Math.round(zoomNow.current)),
      onPanResponderTerminationRequest: () => false,
    });
  }, [showWords, zoom]);

  const here = WANDER_LEVELS[level];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StarField count={80} containerOpacity={0.55} drift={10} />
      <ShiftZoomScene
        zoom={zoom}
        size={size}
        centerX={centre.x}
        centerY={centre.y}
        ambientMotion={!reduceMotion}
        testID="wander-scene"
      />
      {picked ? (
        <View
          pointerEvents="none"
          style={[
            styles.pick,
            {
              left: centre.x + picked.x * size - 22,
              top: centre.y + picked.y * size - 22,
            },
          ]}
        />
      ) : null}

      <View
        {...gesture.panHandlers}
        style={StyleSheet.absoluteFill}
        testID="wander-touch"
      />
      {/* The same things to tap, for a screen reader. */}
      {resting
        ? here.spots.map((spot) => (
            <View
              key={spot.name}
              accessible
              accessibilityRole="button"
              accessibilityLabel={spot.name}
              onAccessibilityTap={() => setPicked(spot)}
              pointerEvents="none"
              style={[
                styles.reader,
                {
                  left: centre.x + spot.x * size - 22,
                  top: centre.y + spot.y * size - 22,
                },
              ]}
            />
          ))
        : null}

      <Animated.View
        pointerEvents="none"
        style={[styles.words, { top: topPad + 60, opacity: words }]}
      >
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[
            styles.title,
            small && styles.titleSmall,
            { color: colors.foreground },
          ]}
        >
          {here.title}
        </Text>
        <Text
          style={[
            styles.line,
            small && styles.lineSmall,
            { color: colors.mutedForeground },
          ]}
        >
          {here.line}
        </Text>
      </Animated.View>

      <View
        pointerEvents="box-none"
        style={[styles.bottom, { paddingBottom: bottomPad + 14 }]}
      >
        {picked ? (
          <View
            accessibilityLiveRegion="polite"
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardTop}>
              <Text style={[styles.cardName, { color: colors.foreground }]}>
                {picked.name}
              </Text>
              {picked.blackHole ? (
                <CalmPressable
                  onPress={() => router.push("/black-hole")}
                  accessibilityRole="button"
                  style={[styles.fall, { borderColor: colors.primary + "88" }]}
                >
                  <Text style={[styles.fallText, { color: colors.primary }]}>
                    Fall in
                  </Text>
                </CalmPressable>
              ) : null}
            </View>
            <Text style={[styles.cardLine, { color: colors.mutedForeground }]}>
              {picked.line}
            </Text>
          </View>
        ) : (
          <Animated.Text
            pointerEvents="none"
            style={[styles.hint, { color: colors.primary, opacity: words }]}
          >
            {here.hint}
          </Animated.Text>
        )}

        <View style={styles.dots}>
          {WANDER_LEVELS.map((l, i) => (
            <TouchableOpacity
              key={l.title}
              onPress={() => travelTo(i)}
              accessibilityRole="button"
              accessibilityLabel={`Go to: ${l.title}`}
              accessibilityState={{ selected: i === level }}
              style={styles.dotTouch}
            >
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      i === passing ? "#FFFFFF" : colors.mutedForeground + "66",
                    transform: [{ scale: i === passing ? 1.35 : 1 }],
                  },
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity
        onPress={() => goBackOr(router, "/(tabs)/universe")}
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={[styles.back, { top: topPad + 8 }]}
      >
        <Feather name="arrow-left" size={22} color={colors.primary} />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={music.toggleSound}
        accessibilityRole="button"
        accessibilityLabel={
          music.soundOn ? "Turn the music off" : "Turn the music on"
        }
        style={[styles.sound, { top: topPad + 8 }]}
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
  words: {
    position: "absolute",
    alignSelf: "center",
    alignItems: "center",
    maxWidth: 560,
    paddingHorizontal: 32,
    gap: 6,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontFamily: "YsabeauOffice_700Bold",
    textAlign: "center",
  },
  line: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "YsabeauOffice_500Medium",
    textAlign: "center",
  },
  titleSmall: { fontSize: 24, lineHeight: 30 },
  lineSmall: { fontSize: 15, lineHeight: 21 },
  reader: { position: "absolute", width: 44, height: 44 },
  pick: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.85)",
  },
  bottom: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    gap: 8,
  },
  hint: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "YsabeauOffice_600SemiBold",
  },
  card: {
    width: "88%",
    maxWidth: 420,
    borderWidth: 1,
    borderRadius: calmSpace.radius.medium,
    paddingVertical: 16,
    paddingHorizontal: 20,
    gap: 4,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardName: {
    fontSize: 18,
    lineHeight: 25,
    fontFamily: "YsabeauOffice_700Bold",
  },
  cardLine: {
    fontSize: 16,
    lineHeight: 23,
    fontFamily: "YsabeauOffice_500Medium",
  },
  fall: {
    minHeight: calmSpace.touchTarget,
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 24,
  },
  fallText: { ...calmTypography.button },
  dots: { flexDirection: "row" },
  dotTouch: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  back: { position: "absolute", left: 24, padding: 12 },
  sound: { position: "absolute", right: 24, padding: 12 },
});
