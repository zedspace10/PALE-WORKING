import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CalmPressable } from "@/components/CalmPressable";
import { IllustrationDisclosure } from "@/components/IllustrationDisclosure";
import { ShiftZoomScene } from "@/components/ShiftZoomScene";
import { StarField } from "@/components/StarField";
import { SHIFT_STAGES } from "@/constants/cosmicData";
import { personalJourneyLines } from "@/constants/personalJourney";
import {
  ENTRY_FADE_MS,
  FADE_MS,
  FALL_IN_MS,
  FALL_WAIT_MS,
  STAGE_DURATIONS_MS,
  STAGE_TURNS,
  ZOOM_HOME_MS,
  ZOOM_OUT_MS,
} from "@/constants/shiftTiming";
import {
  fallToEarth,
  GALAXY_CROP,
  GALAXY_SUN_DEG,
  MILKY_WAY_LEVEL,
  SHIFT_MAX_ZOOM,
  shortestTurn,
} from "@/constants/shiftZoom";
import { getTonightsEvent } from "@/constants/skyEvents";
import { calmSpace, calmTypography } from "@/constants/ui";
import { useBirthday, useShiftCount } from "@/hooks/useBirthday";
import {
  travelledWhileAway,
  WELCOME_LINE,
  WELCOME_TITLE,
} from "@/constants/shiftWelcome";
import { useColors } from "@/hooks/useColors";
import { goBackOr } from "@/hooks/useGoBack";
import { useHomeHeroMotionActive } from "@/hooks/useHomeHeroMotionActive";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useShiftMusic } from "@/hooks/useShiftMusic";

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);

/**
 * The line shown at the end of the journey. Never blocks the sequence: if
 * anything goes wrong, the journey simply ends without it as it did before.
 */
function readTonight(): string | null {
  try {
    return getTonightsEvent()?.line ?? null;
  } catch {
    return null;
  }
}

type CompletionPhase = "contracting" | "welcomeBack" | "welcomeSub" | "done";

/**
 * About a minute: in from the turning galaxy on You to Earth, out to everything we can see, and
 * home again. It opens on the same galaxy, in the same place and turned the same way.
 */
export default function JourneyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { height: viewportHeight, width: viewportWidth } =
    useWindowDimensions();
  const router = useRouter();
  const { count, incrementCount } = useShiftCount();
  const { birthday } = useBirthday();
  // Worked out once, so nothing changes on the way, even past midnight.
  const ownLines = useMemo(
    () => (birthday ? personalJourneyLines(birthday, new Date()) : null),
    [birthday],
  );
  const reduceMotion = useReducedMotion();
  const ambientMotionActive = useHomeHeroMotionActive(reduceMotion);
  const music = useShiftMusic();
  const stopMusic = music.stop;

  // Leaving the Shift screen in any way stops the music.
  useFocusEffect(useCallback(() => () => stopMusic(), [stopMusic]));

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  // The pictures sit below the words, as large as the screen allows.
  const sceneSize = Math.min(viewportWidth * 0.9, viewportHeight * 0.46, 540);
  const sceneCenterY = Math.max(
    topPad + 290 + sceneSize / 2 - 50,
    viewportHeight * 0.635,
  );
  const stageTextTop = topPad + 56;

  // Where the galaxy was on You. Without it, the journey starts from the scene's own galaxy.
  const params = useLocalSearchParams<{
    x?: string;
    y?: string;
    size?: string;
    angle?: string;
  }>();
  const [opening] = useState(() => {
    const [x, y, size, angle] = [
      params.x,
      params.y,
      params.size,
      params.angle,
    ].map((v) => Number(v ?? Number.NaN));
    const known = [x, y, size, angle].every(Number.isFinite) && size > 0;
    const from = known
      ? {
          x: x - viewportWidth / 2,
          y: y - sceneCenterY,
          scale: (size * GALAXY_CROP) / sceneSize,
        }
      : { x: 0, y: 0, scale: 1 };
    const turn = known ? shortestTurn(GALAXY_SUN_DEG, angle) : 0;
    return { turn, fall: fallToEarth(sceneSize, from, turn) };
  });

  const journeyStartedAt = useRef(0);
  const [awayLine, setAwayLine] = useState<string | null>(null);
  const [stage, setStage] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [completionPhase, setCompletionPhase] =
    useState<CompletionPhase | null>(null);

  // Approximate calendar sky context. Read once per journey so it cannot
  // change while the sequence is running. Null on an ordinary night.
  const [tonight, setTonight] = useState<string | null>(null);

  const stageOpacity = useRef(new Animated.Value(0)).current;
  // 0 is Earth, 1 the solar system, 2 the Milky Way, 3 the Local Group, 4 everything we can see.
  const zoom = useRef(new Animated.Value(MILKY_WAY_LEVEL)).current;
  const spin = useRef(new Animated.Value(opening.turn)).current;
  const arrive = useRef(new Animated.Value(0)).current;
  const [arrived, setArrived] = useState(false);
  const welcomeBackOpacity = useRef(new Animated.Value(0)).current;
  const welcomeSubOpacity = useRef(new Animated.Value(0)).current;
  const welcomeAwayOpacity = useRef(new Animated.Value(0)).current;
  const screenFade = useRef(new Animated.Value(1)).current;
  const endButtonsOpacity = useRef(new Animated.Value(0)).current;

  const stageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stageRef = useRef(0);
  const stageRunId = useRef(0);

  const clearStageTimer = () => {
    if (stageTimer.current) {
      clearTimeout(stageTimer.current);
      stageTimer.current = null;
    }
  };

  useEffect(
    () => () => {
      clearStageTimer();
      stageRunId.current += 1;
    },
    [],
  );

  // At the end, the camera flies all the way home to Earth before the welcome.
  const runReturnSequence = useCallback(() => {
    setCompleted(true);
    setCompletionPhase("contracting");
    setAwayLine(
      travelledWhileAway((Date.now() - journeyStartedAt.current) / 1000),
    );

    if (reduceMotion) {
      zoom.setValue(0);
      welcomeBackOpacity.setValue(1);
      welcomeSubOpacity.setValue(1);
      welcomeAwayOpacity.setValue(1);
      endButtonsOpacity.setValue(1);
      setCompletionPhase("done");
      return;
    }

    Animated.timing(spin, {
      toValue: 0,
      duration: ZOOM_HOME_MS,
      easing: easeInOut,
      useNativeDriver: true,
    }).start();
    Animated.timing(zoom, {
      toValue: 0,
      duration: ZOOM_HOME_MS,
      easing: easeInOut,
      useNativeDriver: true,
    }).start(() => {
      setCompletionPhase("welcomeBack");

      Animated.timing(welcomeBackOpacity, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }).start(() => {
        setTimeout(() => {
          setCompletionPhase("welcomeSub");

          Animated.sequence([
            Animated.timing(welcomeSubOpacity, {
              toValue: 1,
              duration: 1200,
              useNativeDriver: true,
            }),
            Animated.delay(1400),
            Animated.timing(welcomeAwayOpacity, {
              toValue: 1,
              duration: 1200,
              useNativeDriver: true,
            }),
          ]).start(() => {
            if (Platform.OS !== "web") {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }

            // Hold here. The journey ends when the person decides it does,
            // not on a timer they cannot see.
            setCompletionPhase("done");
            Animated.timing(endButtonsOpacity, {
              toValue: 1,
              duration: 900,
              useNativeDriver: true,
            }).start();
          });
        }, 1500);
      });
    });
  }, [
    endButtonsOpacity,
    reduceMotion,
    spin,
    welcomeAwayOpacity,
    welcomeBackOpacity,
    welcomeSubOpacity,
    zoom,
  ]);

  const runStage = useCallback(
    (idx: number) => {
      const runId = ++stageRunId.current;
      stageRef.current = idx;

      if (idx >= SHIFT_STAGES.length) {
        if (reduceMotion) {
          stageOpacity.setValue(0);
          incrementCount();
          runReturnSequence();
          return;
        }
        Animated.timing(stageOpacity, {
          toValue: 0,
          duration: FADE_MS,
          useNativeDriver: true,
        }).start(({ finished }) => {
          if (!finished || runId !== stageRunId.current) return;
          incrementCount();
          runReturnSequence();
        });
        return;
      }

      // The last stage stays on the whole observable universe.
      const target = Math.min(idx, SHIFT_MAX_ZOOM);

      if (reduceMotion) {
        setStage(idx);
        zoom.setValue(target);
        stageOpacity.setValue(1);
        return;
      }

      if (idx > 0)
        Animated.timing(spin, {
          toValue: STAGE_TURNS[idx] ?? 0,
          duration: ZOOM_OUT_MS + (STAGE_DURATIONS_MS[idx] ?? 0),
          easing: easeInOut,
          useNativeDriver: true,
        }).start();

      Animated.parallel([
        Animated.timing(stageOpacity, {
          toValue: 0,
          duration: idx === 0 ? 0 : FADE_MS,
          useNativeDriver: true,
        }),
        Animated.timing(zoom, {
          toValue: target,
          duration: idx === 0 ? 0 : ZOOM_OUT_MS,
          easing: easeInOut,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (!finished || runId !== stageRunId.current) return;
        setStage(idx);
        Animated.timing(stageOpacity, {
          toValue: 1,
          duration: FADE_MS,
          useNativeDriver: true,
        }).start(({ finished: didFadeIn }) => {
          if (!didFadeIn || runId !== stageRunId.current) return;
          const hold = STAGE_DURATIONS_MS[idx] ?? 8000;
          stageTimer.current = setTimeout(
            () => runStage(idx + 1),
            hold - FADE_MS * 2,
          );
        });
      });
    },
    [incrementCount, reduceMotion, runReturnSequence, spin, stageOpacity, zoom],
  );

  const skipStage = () => {
    if (stageRef.current >= SHIFT_STAGES.length) return;
    clearStageTimer();
    stageOpacity.stopAnimation();
    zoom.stopAnimation();
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    music.jumpTo(stageRef.current + 1);
    runStage(stageRef.current + 1);
  };

  // It begins as the screen opens: the galaxy from You, falling in to Earth, then the way out.
  const begun = useRef(false);
  const leavingRef = useRef(false);
  const startMusic = music.start;
  useEffect(() => {
    if (begun.current) return;
    begun.current = true;
    journeyStartedAt.current = Date.now();
    setTonight(readTonight());
    if (reduceMotion) {
      arrive.setValue(1);
      spin.setValue(0);
      setArrived(true);
      startMusic();
      runStage(0);
      return;
    }
    const fall = (value: Animated.Value, toValue: number) =>
      Animated.timing(value, {
        toValue,
        duration: FALL_IN_MS,
        delay: FALL_WAIT_MS,
        easing: easeInOut,
        useNativeDriver: true,
      });
    stageTimer.current = setTimeout(
      startMusic,
      FALL_WAIT_MS + FALL_IN_MS - ENTRY_FADE_MS,
    );
    Animated.parallel([fall(zoom, 0), fall(spin, 0), fall(arrive, 1)]).start(
      ({ finished }) => {
        if (!finished || leavingRef.current) return;
        setArrived(true);
        runStage(0);
      },
    );
  }, [arrive, reduceMotion, runStage, spin, startMusic, zoom]);

  // Leaving fades it away, with the music a little slower, and then closes the screen.
  const endJourney = (lookUp = false) => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    clearStageTimer();
    stageRunId.current += 1;
    stageOpacity.stopAnimation();
    zoom.stopAnimation();
    const close = () => {
      if (lookUp) router.replace("/tonight-sky");
      else goBackOr(router, "/(tabs)/you");
    };
    if (reduceMotion) {
      stopMusic();
      close();
      return;
    }
    stopMusic(1600);
    Animated.timing(screenFade, {
      toValue: 0,
      duration: 900,
      easing: easeInOut,
      useNativeDriver: true,
    }).start(close);
  };

  const currentStage = SHIFT_STAGES[stage];
  const stageLine = ownLines?.[stage] ?? currentStage?.subtitle;
  const lastStage = stage === SHIFT_STAGES.length - 1;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.journeyBackdrop,
          {
            backgroundColor: colors.background,
            opacity: screenFade,
          },
        ]}
      >
        <StarField
          count={90}
          containerOpacity={0.55}
          drift={reduceMotion ? 0 : 16}
        />
        <ShiftZoomScene
          zoom={zoom}
          size={sceneSize}
          centerX={viewportWidth / 2}
          centerY={sceneCenterY}
          ambientMotion={ambientMotionActive}
          pulse={!completed && lastStage}
          spin={spin}
          arrive={arrive}
          fall={opening.fall}
          testID="shift-zoom-scene"
        />
      </Animated.View>

      <Animated.View style={[styles.journeyContent, { opacity: screenFade }]}>
        {/* Always-visible back button */}
        <TouchableOpacity
          onPress={() => endJourney()}
          accessibilityRole="button"
          accessibilityLabel="Leave the journey"
          style={{
            position: "absolute",
            top: topPad + 12,
            left: 24,
            zIndex: 200,
            padding: 12,
          }}
        >
          <Feather name="arrow-left" size={22} color={colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={music.toggleSound}
          accessibilityRole="button"
          accessibilityLabel={
            music.soundOn ? "Turn the music off" : "Turn the music on"
          }
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{
            position: "absolute",
            top: topPad + 12,
            right: 24,
            zIndex: 200,
            padding: 12,
          }}
        >
          <Feather
            name={music.soundOn ? "volume-2" : "volume-x"}
            size={20}
            color={colors.primary + (music.soundOn ? "CC" : "88")}
          />
        </TouchableOpacity>

        {arrived && !completed && (count > 0 || reduceMotion) && (
          <TouchableOpacity
            onPress={skipStage}
            style={[styles.skipBtn, { bottom: bottomPad + 28 }]}
            accessibilityRole="button"
            accessibilityLabel="Skip to the next stage"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}

        {!completed && currentStage && (
          <Animated.View
            style={[
              styles.stageTextWrap,
              { opacity: stageOpacity, top: stageTextTop },
            ]}
          >
            <Text style={[styles.stageTitle, { color: colors.foreground }]}>
              {currentStage.title}
            </Text>
            {stageLine ? (
              <Text
                style={[
                  styles.stageSubtitle,
                  { color: colors.mutedForeground },
                ]}
              >
                {stageLine}
              </Text>
            ) : null}
            <IllustrationDisclosure explanation="Sizes and distances are squeezed so each step fits on screen, not one physical scale." />
          </Animated.View>
        )}

        {completed && (
          <View style={[styles.completeWrap, { top: stageTextTop + 24 }]}>
            <Animated.Text
              style={[
                styles.welcomeBack,
                { color: colors.foreground, opacity: welcomeBackOpacity },
              ]}
            >
              {WELCOME_TITLE}
            </Animated.Text>

            <Animated.Text
              style={[
                styles.welcomeSub,
                { color: colors.mutedForeground, opacity: welcomeSubOpacity },
              ]}
            >
              {WELCOME_LINE}
            </Animated.Text>

            {awayLine ? (
              <Animated.Text
                style={[
                  styles.welcomeAway,
                  {
                    color: colors.mutedForeground,
                    opacity: welcomeAwayOpacity,
                  },
                ]}
              >
                {awayLine}
              </Animated.Text>
            ) : null}
          </View>
        )}

        {completionPhase === "done" && (
          <Animated.View
            style={[
              styles.endActions,
              { opacity: endButtonsOpacity, bottom: bottomPad + 40 },
            ]}
          >
            {tonight && (
              <Text
                style={[styles.tonightLine, { color: colors.mutedForeground }]}
              >
                {tonight}
              </Text>
            )}

            <CalmPressable
              onPress={() => endJourney()}
              style={styles.returnBtn}
              accessibilityRole="button"
              accessibilityLabel="Return"
            >
              <Text style={styles.returnText}>Return</Text>
            </CalmPressable>

            <CalmPressable
              onPress={() => endJourney(true)}
              style={styles.universeLink}
              accessibilityRole="button"
              accessibilityLabel="Go and look up"
            >
              <Text style={styles.universeLinkText}>Go and look up</Text>
            </CalmPressable>
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: "hidden" },
  journeyBackdrop: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
    zIndex: 2,
  },
  journeyContent: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 4,
  },
  stageTextWrap: {
    position: "absolute",
    alignItems: "center",
    paddingHorizontal: 36,
    gap: 10,
    maxWidth: 620,
    width: "100%",
    zIndex: 2,
  },
  stageTitle: {
    fontSize: 28,
    fontFamily: "Jost_600SemiBold",
    textAlign: "center",
    lineHeight: 34,
  },
  stageSubtitle: {
    fontSize: 16,
    fontFamily: "Jost_400Regular",
    textAlign: "center",
    lineHeight: 26,
  },
  completeWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 40,
  },
  welcomeBack: {
    fontSize: 36,
    fontFamily: "Jost_600SemiBold",
    textAlign: "center",
  },
  welcomeSub: {
    fontSize: 18,
    fontFamily: "Jost_400Regular",
    textAlign: "center",
    lineHeight: 28,
  },
  welcomeAway: {
    fontSize: 16,
    fontFamily: "Jost_400Regular",
    textAlign: "center",
    lineHeight: 25,
    marginTop: 10,
  },
  skipBtn: {
    position: "absolute",
    right: 28,
    paddingVertical: 8,
    paddingHorizontal: 10,
    zIndex: 200,
  },
  skipText: {
    color: "rgba(169,149,255,0.7)",
    fontSize: 14,
    fontFamily: "Jost_400Regular",
  },
  tonightLine: {
    fontSize: 14,
    fontFamily: "Jost_400Regular",
    lineHeight: 23,
    textAlign: "center",
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  endActions: {
    position: "absolute",
    maxWidth: 340,
    alignSelf: "center",
    alignItems: "center",
    gap: 22,
  },
  returnBtn: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: calmSpace.touchTarget,
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderWidth: 1,
    borderColor: "rgba(169,149,255,0.55)",
    borderRadius: 24,
  },
  returnText: {
    color: "#C4B8FF",
    ...calmTypography.button,
  },
  universeLink: {
    alignSelf: "center",
    minHeight: calmSpace.touchTarget,
    justifyContent: "center",
  },
  universeLinkText: {
    color: "#A995FF",
    ...calmTypography.button,
  },
});
