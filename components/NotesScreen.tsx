import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LightSignal } from "@/components/LightSignal";
import { PeopleToTalkTo } from "@/components/PeopleToTalkTo";
import { SaidBack } from "@/components/SaidBack";
import { SolidButton } from "@/components/SolidButton";
import {
  ABOUT_REPLIES,
  HELP_LINE,
  moodOf,
  OFFERS_PEOPLE,
  REPLIES_STORAGE_KEY,
  replyTo,
  type DiaryReply,
} from "@/constants/diaryReplies";
import {
  JOURNAL_STORAGE_KEY,
  KEPT_LINE,
  keptOnWords,
  LET_GO_KEPT_ASK,
  MAX_JOURNAL_ENTRY,
  newEntry,
  pageDate,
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

type Written = { id: string; at: number; entry?: JournalEntry; note?: Note };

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
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 24 : insets.top;
  // Room for the tab bar under the last note
  const bottomPad = (Platform.OS === "web" ? 34 : insets.bottom) + 70;

  const [notes, setNotes] = useState<Note[]>([]);
  const [line, setLine] = useState("");
  const [to, setTo] = useState(DEFAULT_DESTINATION);
  // Which kind of place the picker shows; follows the chosen place.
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

  // A milestone notification opens the note it is about.
  const params = useLocalSearchParams<{
    note?: string;
    opened?: string;
  }>();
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

  // Whether NOURI will say when each note passes a milestone; offered once a note is sent.
  const [milestonesOn, setMilestonesOn] = useState<boolean | null>(null);
  useEffect(() => {
    areNoteMilestonesOn().then(setMilestonesOn);
  }, []);
  const turnOnMilestones = async () => {
    setMilestonesOn(await setNoteMilestones(true).catch(() => false));
  };

  // Ride along with a note in the 3D universe. It is handed over inside the phone.
  const follow = (note: Note) =>
    router.push({ pathname: "/follow", params: { note: note.id } });

  const tooLong = line.trim().length > MAX_NOTE_LINE;
  // Whether NOURI says something back. On unless they turn it off.
  const [answers, setAnswers] = useState(true);
  useEffect(() => {
    AsyncStorage.getItem(REPLIES_STORAGE_KEY)
      .then((v) => setAnswers(v !== "off"))
      .catch(() => undefined);
  }, []);
  const turnAnswers = (on: boolean) => {
    setAnswers(on);
    AsyncStorage.setItem(REPLIES_STORAGE_KEY, on ? "on" : "off").catch(
      () => undefined,
    );
  };

  // The entry just written, shown at the top of the page with its reply.
  const [justKept, setJustKept] = useState<JournalEntry | null>(null);
  // People to talk to are always one tap away, whatever was written: word lists miss things.
  const [people, setPeople] = useState(false);
  // The one in the diary that is open, showing all of it and what can be done with it.
  const [openId, setOpenId] = useState<string | null>(null);

  const keep = () => {
    if (!line.trim()) return;
    const entry = newEntry(line);
    const reply = replyTo(
      entry.text,
      journal.flatMap((e) => (e.reply ? [e.reply.line] : [])),
    );
    // Someone who may be in danger is always shown people to talk to, even with replies off.
    if (answers || reply.mood === "help") entry.reply = reply;
    saveJournal([entry, ...journal]);
    setJustKept(entry);
    setPeople(false);
    setLine("");
    setSendingFrom(null);
    setStage("kept");
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };
  const chooseWhere = () => {
    if (tooLong) return;
    setStage("where");
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };
  const writeMore = () => {
    setJustKept(null);
    setCurrent(null);
    setSendingFrom(null);
    setLine("");
    setStage("compose");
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
      if (justKept?.id === id) writeMore();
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
  // One diary: what was kept and what was sent, newest first, under the day it was written.
  const days = useMemo(() => {
    const all: Written[] = [
      ...journal
        .filter((e) => !(stage === "kept" && e.id === justKept?.id))
        .map((entry) => ({ id: entry.id, at: entry.at, entry })),
      ...notes
        .filter((n) => n.id !== current?.id)
        .map((note) => ({ id: note.id, at: note.sentAt, note })),
    ].sort((a, b) => b.at - a.at);
    const out: { day: string; written: Written[] }[] = [];
    for (const w of all) {
      const day = keptOnWords(w.at, now);
      const last = out.at(-1);
      if (last?.day === day) last.written.push(w);
      else out.push({ day, written: [w] });
    }
    return out;
  }, [journal, notes, current, justKept, stage, now]);

  const peopleAfter = (reply: DiaryReply, fresh: boolean) =>
    reply.mood === "help" && fresh
      ? "open"
      : OFFERS_PEOPLE.includes(reply.mood)
        ? "offer"
        : undefined;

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
          <View>
            <Text style={[styles.date, { color: colors.mutedForeground }]}>
              {pageDate(now)}
            </Text>
            <TextInput
              value={line}
              onChangeText={setLine}
              maxLength={MAX_JOURNAL_ENTRY}
              multiline
              scrollEnabled={false}
              textAlignVertical="top"
              placeholder="Write about today, or anything on your mind"
              placeholderTextColor={colors.mutedForeground + "99"}
              selectionColor={colors.primary}
              accessibilityLabel="Today's page"
              style={[
                styles.page,
                // No outline around the page in a browser; the cursor is enough.
                Platform.OS === "web"
                  ? ({ outlineStyle: "none" } as object)
                  : null,
                { color: colors.foreground },
              ]}
            />
            {line.trim() ? (
              <>
                {tooLong && (
                  <Text
                    style={[styles.small, { color: colors.mutedForeground }]}
                  >
                    {TOO_LONG_TO_SEND(MAX_NOTE_LINE)}
                  </Text>
                )}
                <View style={styles.choice}>
                  <SolidButton
                    label="Keep it"
                    onPress={keep}
                    accessibilityHint="Saves it in your diary, on this phone only"
                  />
                  {!tooLong && (
                    <TouchableOpacity
                      onPress={chooseWhere}
                      accessibilityRole="button"
                      accessibilityHint="Choose where it travels"
                      style={styles.textButton}
                    >
                      <Text
                        style={[
                          styles.textButtonWords,
                          { color: colors.foreground },
                        ]}
                      >
                        Send it to the stars
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </>
            ) : (
              <Text style={[styles.small, { color: colors.mutedForeground }]}>
                {KEPT_LINE}
              </Text>
            )}
          </View>
        )}

        {stage === "kept" && justKept && (
          <View style={styles.section}>
            <Text style={[styles.date, { color: colors.mutedForeground }]}>
              {pageDate(justKept.at)}
            </Text>
            <Text style={[styles.pageText, { color: colors.foreground }]}>
              {justKept.text}
            </Text>
            {justKept.reply ? (
              <SaidBack
                key={justKept.id}
                fresh
                line={justKept.reply.line}
                people={peopleAfter(justKept.reply, true)}
              />
            ) : null}
            <TouchableOpacity
              onPress={writeMore}
              accessibilityRole="button"
              style={styles.textButton}
            >
              <Text
                style={[styles.textButtonWords, { color: colors.foreground }]}
              >
                Write more
              </Text>
            </TouchableOpacity>
            {justKept.reply?.mood === "help" ? null : (
              <View style={styles.about}>
                <Text style={[styles.small, { color: colors.mutedForeground }]}>
                  {answers
                    ? ABOUT_REPLIES
                    : "NOURI is not replying to what you write."}
                </Text>
                <View style={styles.choice}>
                  <TouchableOpacity
                    onPress={() => turnAnswers(!answers)}
                    accessibilityRole="button"
                    style={styles.letGoButton}
                  >
                    <Text
                      style={[
                        styles.small,
                        styles.underlined,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      {answers ? "Turn replies off" : "Turn replies on"}
                    </Text>
                  </TouchableOpacity>
                  {justKept.reply &&
                  OFFERS_PEOPLE.includes(justKept.reply.mood) ? null : (
                    <TouchableOpacity
                      onPress={() => setPeople((was) => !was)}
                      accessibilityRole="button"
                      accessibilityState={{ expanded: people }}
                      style={styles.letGoButton}
                    >
                      <Text
                        style={[
                          styles.small,
                          styles.underlined,
                          { color: colors.mutedForeground },
                        ]}
                      >
                        Talk to someone
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                {people ? <PeopleToTalkTo /> : null}
              </View>
            )}
          </View>
        )}

        {stage === "where" && (
          <View style={styles.section}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Where should it go?
            </Text>
            <Text style={[styles.quote, { color: colors.foreground }]}>
              {line.trim() || "Hello from Earth."}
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
            <SolidButton
              label={`Send it to ${chosen?.short ?? "the stars"}`}
              onPress={send}
            />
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
              <Text style={[styles.title, { color: colors.foreground }]}>
                {sentHeading(current.sentAt, now)}
              </Text>
              <Text style={[styles.pageText, { color: colors.foreground }]}>
                {current.text}
              </Text>
              {moodOf(current.text) === "help" && stage === "sent" && (
                <>
                  <Text style={[styles.body, { color: colors.foreground }]}>
                    {HELP_LINE}
                  </Text>
                  <PeopleToTalkTo />
                </>
              )}
              <Text style={[styles.far, { color: colors.foreground }]}>
                It is {formatKm(kmTravelled(current.sentAt, now))} away,{" "}
                {progressWords(current, now)}, on its way to {dest.name}.
              </Text>
              <Text style={[styles.body, { color: colors.mutedForeground }]}>
                It travels at the speed of light, and {arrivalWords(dest)}.
              </Text>

              {stage === "sent" && (
                <View style={styles.actions}>
                  <SolidButton
                    label="Follow it"
                    onPress={() => follow(current)}
                  />
                  {!current.light && (
                    <TouchableOpacity
                      onPress={startAim}
                      accessibilityRole="button"
                      style={styles.textButton}
                    >
                      <Text
                        style={[
                          styles.textButtonWords,
                          { color: colors.foreground },
                        ]}
                      >
                        Send it with real light too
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
                      style={styles.textButton}
                    >
                      <Text
                        style={[
                          styles.textButtonWords,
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
                        ? "NOURI will tell you when it arrives."
                        : `NOURI will tell you as it passes each milestone, and each year it travels${dest.ly <= 100 ? ", until it arrives" : ""}.`}
                    </Text>
                  )}
                  <TouchableOpacity
                    onPress={writeMore}
                    accessibilityRole="button"
                    style={styles.textButton}
                  >
                    <Text
                      style={[
                        styles.textButtonWords,
                        { color: colors.foreground },
                      ]}
                    >
                      Write more
                    </Text>
                  </TouchableOpacity>
                  {letGoControls(current.id)}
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
                      Without your location NOURI cannot tell where {dest.name}{" "}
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

        {stage !== "aim" &&
          stage !== "where" &&
          days.map(({ day, written }) => (
            <View key={day} style={styles.day}>
              <Text style={[styles.date, { color: colors.mutedForeground }]}>
                {day}
              </Text>
              {written.map((w) => {
                const text = w.entry?.text ?? w.note!.text;
                const open = openId === w.id;
                const d = w.note ? destinationOf(w.note) : null;
                return (
                  <View key={w.id} style={styles.written}>
                    <Pressable
                      onPress={() => {
                        setOpenId(open ? null : w.id);
                        setLetGoId(null);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ expanded: open }}
                      accessibilityHint="Shows what you can do with it"
                    >
                      <Text
                        numberOfLines={open ? undefined : 6}
                        style={[styles.entry, { color: colors.foreground }]}
                      >
                        {text}
                      </Text>
                    </Pressable>
                    {w.entry?.reply ? (
                      <SaidBack
                        line={w.entry.reply.line}
                        people={
                          open || w.entry.reply.mood === "help"
                            ? peopleAfter(w.entry.reply, false)
                            : undefined
                        }
                      />
                    ) : null}
                    {w.note && d ? (
                      <Text
                        style={[
                          styles.small,
                          { color: colors.mutedForeground },
                        ]}
                      >
                        On its way to {d.name},{" "}
                        {formatKm(kmTravelled(w.note.sentAt, now))} out.{" "}
                        <Text
                          onPress={() => follow(w.note!)}
                          accessibilityRole="button"
                          style={{ color: colors.primary }}
                        >
                          Follow it
                        </Text>
                      </Text>
                    ) : null}
                    {open && (
                      <View style={styles.choice}>
                        {w.entry && letGoId !== w.id && (
                          <TouchableOpacity
                            onPress={() => sendOut(w.entry!)}
                            accessibilityRole="button"
                            style={styles.letGoButton}
                          >
                            <Text
                              style={[styles.link, { color: colors.primary }]}
                            >
                              Send it to the stars
                            </Text>
                          </TouchableOpacity>
                        )}
                        {letGoControls(w.id)}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          ))}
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
    fontFamily: "Jost_600SemiBold",
  },
  body: { fontSize: 16, lineHeight: 25, fontFamily: "Jost_400Regular" },
  aim: { fontSize: 18, lineHeight: 28, fontFamily: "Jost_500Medium" },
  quote: {
    fontSize: 18,
    lineHeight: 28,
    fontFamily: "Jost_400Regular",
  },
  label: { fontSize: 14, fontFamily: "Jost_600SemiBold" },
  kinds: { gap: 8, paddingVertical: 2 },
  kind: {
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 36,
    paddingHorizontal: 14,
  },
  kindText: { fontSize: 16, fontFamily: "Jost_500Medium" },
  stars: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  star: {
    alignItems: "center",
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 16,
  },
  starName: { fontSize: 16, fontFamily: "Jost_600SemiBold" },
  chosen: { borderRadius: 16, borderWidth: 1, gap: 4, padding: 16 },
  chosenName: { fontSize: 16, fontFamily: "Jost_600SemiBold" },
  chosenLine: { fontSize: 16, lineHeight: 24, fontFamily: "Jost_400Regular" },
  secondary: { justifyContent: "center", minHeight: 44 },
  secondaryText: { fontSize: 16, fontFamily: "Jost_500Medium" },
  noteMeta: { fontSize: 14, lineHeight: 20, fontFamily: "Jost_400Regular" },
  letGoRow: { flexDirection: "row", gap: 20, alignItems: "center" },
  letGoButton: { minHeight: 44, justifyContent: "center" },
  letGoAsk: { borderRadius: 14, borderWidth: 1, gap: 4, padding: 14 },
  link: { fontSize: 16, lineHeight: 23, fontFamily: "Jost_500Medium" },
  // The diary: the date, then the page, with nothing drawn around it.
  date: { fontSize: 16, lineHeight: 23, fontFamily: "Jost_400Regular" },
  page: {
    fontSize: 23,
    lineHeight: 33,
    fontFamily: "Jost_400Regular",
    minHeight: 150,
    paddingHorizontal: 0,
    paddingTop: 10,
    paddingBottom: 14,
  },
  pageText: { fontSize: 23, lineHeight: 33, fontFamily: "Jost_400Regular" },
  far: {
    fontSize: 18,
    lineHeight: 27,
    fontFamily: "Jost_400Regular",
    fontVariant: ["tabular-nums"],
    marginTop: 8,
  },
  small: { fontSize: 15, lineHeight: 22, fontFamily: "Jost_400Regular" },
  about: { gap: 2 },
  underlined: { textDecorationLine: "underline" },
  choice: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 22,
    rowGap: 4,
    marginTop: 8,
  },
  textButton: { minHeight: 44, justifyContent: "center" },
  textButtonWords: { fontSize: 17, fontFamily: "Jost_500Medium" },
  day: { gap: 14, marginTop: 14 },
  written: { gap: 10, marginBottom: 14 },
  entry: { fontSize: 18, lineHeight: 27, fontFamily: "Jost_400Regular" },
});
