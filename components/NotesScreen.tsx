import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LightSignal } from "@/components/LightSignal";
import { NoteMilestonesToggle } from "@/components/NoteMilestonesToggle";
import {
  JOURNAL_STORAGE_KEY,
  KEPT_LINE,
  keptOnWords,
  LET_GO_KEPT_ASK,
  MAX_JOURNAL_ENTRY,
  newEntry,
  parseJournal,
  TOO_LONG_TO_SEND,
  withoutEntry,
  type JournalEntry,
} from "@/constants/journal";
import { StarField } from "@/components/StarField";
import {
  LOCATION_CACHE_KEY,
  parseCachedLocation,
  withTimeout,
  type Coordinates,
} from "@/constants/location";
import {
  aimAt,
  CATEGORIES,
  resolveDestination,
  type DestinationKind,
  arrivalWords,
  DEFAULT_DESTINATION,
  DESTINATIONS,
  destinationOf,
  formatKm,
  heightWords,
  kmTravelled,
  LET_GO_ASK,
  LET_GO_DONE,
  MAX_NOTE_LINE,
  newNote,
  noteLink,
  NOTES_STORAGE_KEY,
  parseNotes,
  progressWords,
  withoutNote,
  type Aim,
  type Note,
} from "@/constants/notes";
import {
  areNoteMilestonesOn,
  refreshNoteMilestones,
  setNoteMilestones,
} from "@/constants/noteMilestones";
import { useColors } from "@/hooks/useColors";
import { useResetScrollOnFocus } from "@/hooks/useResetScrollOnFocus";

// A location a few weeks old is still good enough to say which way to face.
const AIM_LOCATION_MAX_AGE_MS = 30 * 86_400_000;

async function findWhere(): Promise<Coordinates | null> {
  const cached = parseCachedLocation(
    await AsyncStorage.getItem(LOCATION_CACHE_KEY).catch(() => null),
    Date.now(),
    AIM_LOCATION_MAX_AGE_MS,
  );
  if (cached.ok) return { lat: cached.value.lat, lng: cached.value.lng };
  try {
    const { status } = await withTimeout(
      Location.requestForegroundPermissionsAsync(),
      10_000,
      "Location permission request timed out",
    );
    if (status !== "granted") return null;
    const position = await withTimeout(
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      }),
      10_000,
      "Location request timed out",
    );
    return { lat: position.coords.latitude, lng: position.coords.longitude };
  } catch {
    return null;
  }
}

// Write first, then keep it or send it. Choosing where only comes after "Send it".
type Stage = "compose" | "where" | "kept" | "sent" | "aim" | "light";

const capitalise = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** "It has left Earth." just after sending; after that, when it was sent, so it is clear which. */
function sentHeading(sentAt: number, now: number): string {
  if (now - sentAt < 10 * 60_000) return "It has left Earth.";
  const when = keptOnWords(sentAt, now);
  return when === "Today" || when === "Yesterday"
    ? `You sent it ${when.toLowerCase()}.`
    : `You sent it on ${when}.`;
}

/**
 * Send a note to the universe: the Notes tab.
 */
export function NotesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 24 : insets.top;
  // Room for the tab bar under the last note
  const bottomPad = (Platform.OS === "web" ? 34 : insets.bottom) + 70;

  const [notes, setNotes] = useState<Note[]>([]);
  const [line, setLine] = useState("");
  const [to, setTo] = useState(DEFAULT_DESTINATION);
  // Which kind of place the picker shows; follows the chosen place (Explore can choose one).
  const kindOf = (id: string): DestinationKind =>
    DESTINATIONS.find((d) => d.id === id)?.kind ?? "star";
  const [kind, setKind] = useState<DestinationKind>(
    kindOf(DEFAULT_DESTINATION),
  );
  useEffect(() => setKind(kindOf(to)), [to]);
  const [stage, setStage] = useState<Stage>("compose");
  const [current, setCurrent] = useState<Note | null>(null);
  const [aim, setAim] = useState<Aim | null | "none">(null);
  const [now, setNow] = useState(Date.now());

  const scrollRef = useRef<ScrollView>(null);

  // Explore can open Notes with a star already chosen ("Send a note here"), and a milestone
  // notification opens the note it is about.
  const params = useLocalSearchParams<{
    to?: string;
    note?: string;
    opened?: string;
  }>();
  useEffect(() => {
    const wanted = typeof params.to === "string" ? params.to : undefined;
    if (wanted && DESTINATIONS.some((d) => d.id === wanted)) {
      setTo(wanted);
      setCurrent(null);
      setStage("compose");
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }
  }, [params.to]);
  useResetScrollOnFocus(scrollRef);

  const [journal, setJournal] = useState<JournalEntry[]>([]);
  // The kept entry being sent out, so it moves from Kept to Sent once it goes.
  const [sendingFrom, setSendingFrom] = useState<string | null>(null);
  const saveJournal = (next: JournalEntry[]) => {
    setJournal(next);
    AsyncStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(next)).catch(
      () => undefined,
    );
  };

  useEffect(() => {
    AsyncStorage.getItem(NOTES_STORAGE_KEY)
      .then((raw) => setNotes(parseNotes(raw)))
      .catch(() => undefined);
    AsyncStorage.getItem(JOURNAL_STORAGE_KEY)
      .then((raw) => setJournal(parseJournal(raw)))
      .catch(() => undefined);
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Each notification is opened once, after the notes have loaded.
  const openedFrom = useRef<string | null>(null);
  useEffect(() => {
    const wanted = typeof params.note === "string" ? params.note : undefined;
    const key = `${params.opened ?? ""}:${wanted ?? ""}`;
    if (!wanted || openedFrom.current === key) return;
    const note = notes.find((n) => n.id === wanted);
    if (!note) return;
    openedFrom.current = key;
    setCurrent(note);
    setStage("sent");
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [params.note, params.opened, notes]);

  const save = (next: Note[]) => {
    setNotes(next);
    AsyncStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next))
      .then(() => refreshNoteMilestones())
      .catch(() => undefined);
  };

  // Whether Nouri will say when each note passes a milestone; offered once a note is sent.
  const [milestonesOn, setMilestonesOn] = useState<boolean | null>(null);
  useEffect(() => {
    areNoteMilestonesOn().then(setMilestonesOn);
  }, []);
  const turnOnMilestones = async () => {
    setMilestonesOn(await setNoteMilestones(true).catch(() => false));
  };

  const tooLong = line.trim().length > MAX_NOTE_LINE;
  const keep = () => {
    if (!line.trim()) return;
    saveJournal([newEntry(line), ...journal]);
    setLine("");
    setStage("kept");
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };
  const chooseWhere = () => {
    if (tooLong) return;
    setStage("where");
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };
  const sendOut = (entry: JournalEntry) => {
    setLine(entry.text);
    setSendingFrom(entry.id);
    setStage(entry.text.length > MAX_NOTE_LINE ? "compose" : "where");
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const send = () => {
    const text = line.trim() || "Hello from Earth.";
    const note = newNote(text, to);
    save([note, ...notes]);
    if (sendingFrom) {
      saveJournal(withoutEntry(journal, sendingFrom));
      setSendingFrom(null);
    }
    setCurrent(note);
    setStage("sent");
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const startAim = async () => {
    setStage("aim");
    setAim(null);
    const where = await findWhere();
    if (!where || !current) {
      setAim("none");
      return;
    }
    setAim(aimAt(destinationOf(current), where, new Date()));
  };

  const lightDone = (sent: boolean) => {
    if (sent && current) {
      const marked = { ...current, light: true };
      setCurrent(marked);
      save(notes.map((n) => (n.id === marked.id ? marked : n)));
    }
    setStage("sent");
  };

  // Letting a note go asks once, in place, then removes it from the phone.
  const [letGoId, setLetGoId] = useState<string | null>(null);
  // Where to say it has gone: at the top after letting go of the note just sent, or in the list.
  const [letGone, setLetGone] = useState<"top" | "list" | null>(null);
  useEffect(() => {
    if (!letGone) return;
    const id = setTimeout(() => setLetGone(null), 6000);
    return () => clearTimeout(id);
  }, [letGone]);
  const letGo = (id: string) => {
    if (journal.some((e) => e.id === id)) {
      saveJournal(withoutEntry(journal, id));
      setLetGoId(null);
      return;
    }
    save(withoutNote(notes, id));
    setLetGoId(null);
    setLetGone(current?.id === id ? "top" : "list");
    if (current?.id === id) {
      setCurrent(null);
      setLine("");
      setStage("compose");
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  };

  const letGoControls = (id: string) =>
    letGoId === id ? (
      <View
        style={[
          styles.letGoAsk,
          { borderColor: colors.border, backgroundColor: colors.card },
        ]}
      >
        <Text style={[styles.noteMeta, { color: colors.foreground }]}>
          {journal.some((e) => e.id === id) ? LET_GO_KEPT_ASK : LET_GO_ASK}
        </Text>
        <View style={styles.letGoRow}>
          <TouchableOpacity
            onPress={() => letGo(id)}
            accessibilityRole="button"
            style={styles.letGoButton}
          >
            <Text style={[styles.link, { color: colors.primary }]}>
              Let it go
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setLetGoId(null)}
            accessibilityRole="button"
            style={styles.letGoButton}
          >
            <Text style={[styles.link, { color: colors.mutedForeground }]}>
              Keep it
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    ) : (
      <TouchableOpacity
        onPress={() => setLetGoId(id)}
        accessibilityRole="button"
        accessibilityHint="Removes this note from your phone"
        style={styles.letGoButton}
      >
        <Text style={[styles.link, { color: colors.mutedForeground }]}>
          Let it go
        </Text>
      </TouchableOpacity>
    );

  const dest = current ? destinationOf(current) : null;
  const chosen = DESTINATIONS.find((d) => d.id === to) ?? null;
  const others = useMemo(
    () => notes.filter((n) => n.id !== current?.id),
    [notes, current],
  );

  const button = [styles.primary, { borderColor: colors.luminousBorder }];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StarField count={70} containerOpacity={0.35} />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 12, paddingBottom: bottomPad + 48 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {letGone === "top" && (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.body, { color: colors.primary }]}
          >
            {LET_GO_DONE}
          </Text>
        )}
        {stage === "compose" && (
          <View style={styles.section}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Write it down
            </Text>
            <Text style={[styles.body, { color: colors.mutedForeground }]}>
              Keep it for yourself, or send it out at the speed of light.
            </Text>
            <TextInput
              value={line}
              onChangeText={setLine}
              maxLength={MAX_JOURNAL_ENTRY}
              multiline
              textAlignVertical="top"
              placeholder="What is on your mind?"
              placeholderTextColor={colors.mutedForeground + "80"}
              accessibilityLabel="What you want to write"
              style={[
                styles.input,
                styles.writing,
                {
                  color: colors.foreground,
                  backgroundColor: colors.glassStrong,
                  borderColor: colors.luminousBorder,
                },
              ]}
            />
            {tooLong && (
              <Text
                style={[styles.noteMeta, { color: colors.mutedForeground }]}
              >
                {TOO_LONG_TO_SEND(MAX_NOTE_LINE)}
              </Text>
            )}
            <View style={styles.choice}>
              <TouchableOpacity
                onPress={keep}
                disabled={!line.trim()}
                accessibilityRole="button"
                accessibilityHint="Saves it on this phone only"
                accessibilityState={{ disabled: !line.trim() }}
                style={[
                  styles.primary,
                  styles.choiceButton,
                  {
                    borderColor: colors.border,
                    opacity: line.trim() ? 1 : 0.45,
                  },
                ]}
              >
                <Text
                  style={[styles.primaryText, { color: colors.foreground }]}
                >
                  Keep it
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={chooseWhere}
                disabled={tooLong}
                accessibilityRole="button"
                accessibilityHint="Choose where it travels"
                accessibilityState={{ disabled: tooLong }}
                style={[
                  styles.primary,
                  styles.choiceButton,
                  {
                    borderColor: colors.primary,
                    opacity: tooLong ? 0.45 : 1,
                  },
                ]}
              >
                <Text
                  style={[styles.primaryText, { color: colors.foreground }]}
                >
                  Send it
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {stage === "kept" && (
          <View style={styles.section}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Kept.
            </Text>
            <Text style={[styles.body, { color: colors.mutedForeground }]}>
              {KEPT_LINE}
            </Text>
            <TouchableOpacity
              onPress={() => setStage("compose")}
              accessibilityRole="button"
              style={styles.secondary}
            >
              <Text
                style={[
                  styles.secondaryText,
                  { color: colors.mutedForeground },
                ]}
              >
                Write another
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {stage === "where" && (
          <View style={styles.section}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Where should it go?
            </Text>
            <Text style={[styles.quote, { color: colors.foreground }]}>
              “{line.trim() || "Hello from Earth."}”
            </Text>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>
              Follow it towards
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.kinds}
              accessibilityRole="tablist"
            >
              {CATEGORIES.map((c) => {
                const on = c.kind === kind;
                return (
                  <TouchableOpacity
                    key={c.kind}
                    onPress={() => setKind(c.kind)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: on }}
                    style={[
                      styles.kind,
                      {
                        borderColor: on ? colors.primary : colors.border,
                        backgroundColor: on
                          ? colors.glassStrong
                          : "transparent",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.kindText,
                        {
                          color: on
                            ? colors.foreground
                            : colors.mutedForeground,
                        },
                      ]}
                    >
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <View style={styles.stars}>
              {DESTINATIONS.filter((d) => d.kind === kind).map((d) => {
                const on = d.id === to;
                return (
                  <TouchableOpacity
                    key={d.id}
                    onPress={() => setTo(d.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`${d.name}, ${arrivalWords(resolveDestination(d, now))}`}
                    accessibilityState={{ selected: on }}
                    style={[
                      styles.star,
                      {
                        borderColor: on ? colors.primary : colors.border,
                        backgroundColor: on
                          ? colors.glassStrong
                          : "transparent",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.starName,
                        {
                          color: on
                            ? colors.foreground
                            : colors.mutedForeground,
                        },
                      ]}
                    >
                      {d.short}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {chosen && (
              <View
                style={[
                  styles.chosen,
                  { borderColor: colors.border, backgroundColor: colors.card },
                ]}
              >
                <Text style={[styles.chosenName, { color: colors.foreground }]}>
                  {chosen.name}
                </Text>
                <Text
                  style={[styles.chosenLine, { color: colors.mutedForeground }]}
                >
                  {chosen.line}{" "}
                  {capitalise(arrivalWords(resolveDestination(chosen, now)))}.
                </Text>
              </View>
            )}
            <TouchableOpacity
              onPress={send}
              accessibilityRole="button"
              style={[styles.primary, { borderColor: colors.primary }]}
            >
              <Text style={[styles.primaryText, { color: colors.foreground }]}>
                Send it to {chosen?.short ?? "the stars"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setStage("compose")}
              accessibilityRole="button"
              style={styles.secondary}
            >
              <Text
                style={[
                  styles.secondaryText,
                  { color: colors.mutedForeground },
                ]}
              >
                Back
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {current &&
          dest &&
          (stage === "sent" || stage === "aim" || stage === "light") && (
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.primary }]}>
                On its way to {dest.name}
              </Text>
              <Text style={[styles.title, { color: colors.foreground }]}>
                {sentHeading(current.sentAt, now)}
              </Text>
              <Text style={[styles.quote, { color: colors.foreground }]}>
                “{current.text}”
              </Text>
              <Text style={[styles.big, { color: colors.primary }]}>
                {formatKm(kmTravelled(current.sentAt, now))}
              </Text>
              <Text style={[styles.body, { color: colors.mutedForeground }]}>
                {capitalise(progressWords(current, now))}, travelling at the
                speed of light. It {arrivalWords(dest)}.
              </Text>

              {stage === "sent" && (
                <View style={styles.actions}>
                  {!current.light && (
                    <TouchableOpacity
                      onPress={startAim}
                      accessibilityRole="button"
                      style={[styles.primary, { borderColor: colors.primary }]}
                    >
                      <Text
                        style={[
                          styles.primaryText,
                          { color: colors.foreground },
                        ]}
                      >
                        Send it with real light
                      </Text>
                    </TouchableOpacity>
                  )}
                  {current.light && (
                    <Text style={[styles.body, { color: colors.primary }]}>
                      You also sent it as real light from your phone.
                    </Text>
                  )}
                  {milestonesOn === false && (
                    <TouchableOpacity
                      onPress={turnOnMilestones}
                      accessibilityRole="button"
                      style={button}
                    >
                      <Text
                        style={[
                          styles.primaryText,
                          { color: colors.foreground },
                        ]}
                      >
                        Tell me as it passes each milestone
                      </Text>
                    </TouchableOpacity>
                  )}
                  {milestonesOn === true && (
                    <Text
                      style={[styles.body, { color: colors.mutedForeground }]}
                    >
                      {dest.planet
                        ? "Nouri will tell you when it arrives."
                        : `Nouri will tell you as it passes each milestone, and each year it travels${dest.ly <= 100 ? ", until it arrives" : ""}.`}
                    </Text>
                  )}
                  <TouchableOpacity
                    onPress={() =>
                      Linking.openURL(noteLink(current)).catch(() => undefined)
                    }
                    accessibilityRole="link"
                    style={button}
                  >
                    <Text
                      style={[styles.primaryText, { color: colors.foreground }]}
                    >
                      Follow it on the website
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setCurrent(null);
                      setLine("");
                      setStage("compose");
                    }}
                    accessibilityRole="button"
                    style={styles.secondary}
                  >
                    <Text
                      style={[
                        styles.secondaryText,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      Write another
                    </Text>
                  </TouchableOpacity>
                  <View style={styles.centred}>
                    {letGoControls(current.id)}
                  </View>
                </View>
              )}

              {stage === "aim" && (
                <View style={styles.actions}>
                  {aim === null && (
                    <Text
                      style={[styles.body, { color: colors.mutedForeground }]}
                    >
                      Finding {dest.name} in your sky…
                    </Text>
                  )}
                  {aim !== null && aim !== "none" && aim.kind === "up" && (
                    <Text style={[styles.aim, { color: colors.foreground }]}>
                      Face {aim.direction}, and point the phone{" "}
                      {heightWords(aim.alt)}. {dest.name} is there, whether or
                      not you can see it.
                    </Text>
                  )}
                  {aim !== null && aim !== "none" && aim.kind === "below" && (
                    <Text style={[styles.aim, { color: colors.foreground }]}>
                      {dest.name} is below your horizon right now
                      {aim.risesAt
                        ? `, and rises at about ${aim.risesAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                        : ""}
                      . You can send the light then, or point it straight up
                      now, and it will travel out among the stars all the same.
                    </Text>
                  )}
                  {aim === "none" && (
                    <Text style={[styles.aim, { color: colors.foreground }]}>
                      Without your location Nouri cannot tell where {dest.name}{" "}
                      is tonight. Point the phone straight up instead; the light
                      will travel out among the stars all the same.
                    </Text>
                  )}
                  {aim !== null && (
                    <LightSignal line={current.text} onDone={lightDone} />
                  )}
                  <TouchableOpacity
                    onPress={() => setStage("sent")}
                    accessibilityRole="button"
                    style={styles.secondary}
                  >
                    <Text
                      style={[
                        styles.secondaryText,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      Not now
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

        {letGone === "list" && (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.body, { color: colors.primary }]}
          >
            {LET_GO_DONE}
          </Text>
        )}

        {journal.length > 0 && stage !== "aim" && (
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>
              Kept
            </Text>
            {journal.map((e) => (
              <View
                key={e.id}
                style={[styles.noteRow, { borderColor: colors.border }]}
              >
                <Text
                  style={[styles.noteMeta, { color: colors.mutedForeground }]}
                >
                  {keptOnWords(e.at, now)}
                </Text>
                <Text style={[styles.keptText, { color: colors.foreground }]}>
                  {e.text}
                </Text>
                <View style={styles.letGoRow}>
                  <TouchableOpacity
                    onPress={() => sendOut(e)}
                    accessibilityRole="button"
                    style={styles.letGoButton}
                  >
                    <Text style={[styles.link, { color: colors.primary }]}>
                      Send it out
                    </Text>
                  </TouchableOpacity>
                  {letGoId !== e.id && letGoControls(e.id)}
                </View>
                {letGoId === e.id && letGoControls(e.id)}
              </View>
            ))}
          </View>
        )}

        {others.length > 0 && stage !== "aim" && (
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>
              Sent
            </Text>
            {others.map((n) => {
              const d = destinationOf(n);
              return (
                <View
                  key={n.id}
                  style={[styles.noteRow, { borderColor: colors.border }]}
                >
                  <Text style={[styles.noteText, { color: colors.foreground }]}>
                    “{n.text}”
                  </Text>
                  <Text
                    style={[styles.noteMeta, { color: colors.mutedForeground }]}
                  >
                    To {d.name}. {formatKm(kmTravelled(n.sentAt, now))},{" "}
                    {progressWords(n, now)}.
                    {n.light ? " Also sent as light." : ""}
                  </Text>
                  <View style={styles.letGoRow}>
                    <TouchableOpacity
                      onPress={() =>
                        Linking.openURL(noteLink(n)).catch(() => undefined)
                      }
                      accessibilityRole="link"
                      style={styles.letGoButton}
                    >
                      <Text style={[styles.link, { color: colors.primary }]}>
                        Follow it
                      </Text>
                    </TouchableOpacity>
                    {letGoId !== n.id && letGoControls(n.id)}
                  </View>
                  {letGoId === n.id && letGoControls(n.id)}
                </View>
              );
            })}
          </View>
        )}

        {stage !== "aim" && stage !== "light" && (
          // Keyed so it shows the right state after the offer under a sent note is accepted.
          <NoteMilestonesToggle
            key={String(milestonesOn)}
            onChange={setMilestonesOn}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    alignSelf: "center",
    gap: 28,
    maxWidth: 620,
    paddingHorizontal: 24,
    width: "100%",
  },
  section: { gap: 14 },
  actions: { gap: 12, marginTop: 8 },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  body: { fontSize: 15, lineHeight: 23, fontFamily: "Inter_400Regular" },
  aim: { fontSize: 17, lineHeight: 26, fontFamily: "Inter_500Medium" },
  quote: {
    fontSize: 17,
    lineHeight: 26,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
  },
  big: {
    fontSize: 32,
    lineHeight: 38,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.8,
    fontVariant: ["tabular-nums"],
    marginTop: 8,
  },
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold", letterSpacing: 0.3 },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    minHeight: 52,
    paddingHorizontal: 16,
  },
  kinds: { gap: 8, paddingVertical: 2 },
  kind: {
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 36,
    paddingHorizontal: 14,
  },
  kindText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  stars: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  star: {
    alignItems: "center",
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 16,
  },
  starName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  chosen: { borderRadius: 16, borderWidth: 1, gap: 4, padding: 16 },
  chosenName: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  chosenLine: { fontSize: 14, lineHeight: 21, fontFamily: "Inter_400Regular" },
  primary: {
    alignItems: "center",
    borderRadius: 27,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 54,
    paddingHorizontal: 20,
  },
  primaryText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  secondary: { alignItems: "center", justifyContent: "center", minHeight: 44 },
  secondaryText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  noteRow: { borderTopWidth: 1, gap: 4, paddingTop: 12 },
  writing: { minHeight: 140, paddingTop: 14, paddingBottom: 14 },
  choice: { flexDirection: "row", gap: 12 },
  choiceButton: { flex: 1 },
  keptText: { fontSize: 15, lineHeight: 23, fontFamily: "Inter_400Regular" },
  noteText: { fontSize: 15, lineHeight: 22, fontFamily: "Inter_500Medium" },
  noteMeta: { fontSize: 13, lineHeight: 19, fontFamily: "Inter_400Regular" },
  centred: { alignItems: "center" },
  letGoRow: { flexDirection: "row", gap: 20, alignItems: "center" },
  letGoButton: { minHeight: 44, justifyContent: "center" },
  letGoAsk: { borderRadius: 14, borderWidth: 1, gap: 4, padding: 14 },
  link: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    marginTop: 4,
    minHeight: 32,
    textAlignVertical: "center",
  },
});
