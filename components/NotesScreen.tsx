import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import {
  useFocusEffect,
  useLocalSearchParams,
  useNavigation,
  useRouter,
} from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Arrival } from "@/components/diary/Arrival";
import { ChooseLine } from "@/components/diary/ChooseLine";
import { DiaryPages } from "@/components/diary/DiaryPages";
import { DiaryTop } from "@/components/diary/DiaryTop";
import { KeptPage } from "@/components/diary/KeptPage";
import { AimLight, SentNote } from "@/components/diary/SentNote";
import { diary } from "@/components/diary/styles";
import type { Written } from "@/components/diary/types";
import { WhereTo } from "@/components/diary/WhereTo";
import { WritingPage } from "@/components/diary/WritingPage";
import { SolidButton } from "@/components/SolidButton";
import { StarField } from "@/components/StarField";
import { arrivalsSeen, arrivalToSee } from "@/constants/arrivals";
import {
  dayOf,
  DRAFT_STORAGE_KEY,
  JOURNAL_STORAGE_KEY,
  KEPT_LINE,
  newEntry,
  parseJournal,
  weekdayOf,
  withoutEntry,
  withWords,
  type JournalEntry,
} from "@/constants/journal";
import {
  LOCATION_CACHE_KEY,
  parseCachedLocation,
  withTimeout,
  type Coordinates,
} from "@/constants/location";
import {
  aimAt,
  destinationOf,
  LET_GO_DONE,
  MAX_NOTE_LINE,
  newNote,
  NOTES_STORAGE_KEY,
  parseNotes,
  withoutNote,
  type Aim,
  type Note,
} from "@/constants/notes";
import { notesChanged } from "@/constants/notesChanged";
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

/**
 * One thing on the screen at a time: the diary, a page being written, a page being read, a line
 * being chosen, a place being chosen, or a page that was sent and its light.
 */
type Stage = "diary" | "write" | "page" | "line" | "where" | "sent" | "aim";

/**
 * The Notes tab: a diary. Each page stays on the phone, or goes out to the stars.
 */
export function NotesScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = (Platform.OS === "web" ? 24 : insets.top) + 12;
  // Room for the tab bar under the last thing on the screen
  const bottomPad = (Platform.OS === "web" ? 34 : insets.bottom) + 70;

  const [stage, setStage] = useState<Stage>("diary");
  const [now, setNow] = useState(Date.now());
  const scrollRef = useRef<ScrollView>(null);
  useResetScrollOnFocus(scrollRef);

  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loaded, setLoaded] = useState(false);
  // Today's page while it is being written. It is saved as it is typed.
  const [draft, setDraft] = useState("");
  const saveDraft = (words: string) => {
    setDraft(words);
    (words
      ? AsyncStorage.setItem(DRAFT_STORAGE_KEY, words)
      : AsyncStorage.removeItem(DRAFT_STORAGE_KEY)
    ).catch(() => undefined);
  };
  // The kept page or the sent one that is open. Neither means today's page.
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  // An older page's words while they are being changed.
  const [changed, setChanged] = useState("");
  // What is about to be sent: the whole page, or one line of a page that stays.
  const [sending, setSending] = useState<{
    words: string;
    whole: boolean;
    from: Stage;
  } | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [aim, setAim] = useState<Aim | null | "none">(null);

  useEffect(() => {
    Promise.all(
      [NOTES_STORAGE_KEY, JOURNAL_STORAGE_KEY, DRAFT_STORAGE_KEY].map((key) =>
        AsyncStorage.getItem(key).catch(() => null),
      ),
    ).then(([sent, kept, half]) => {
      setNotes(parseNotes(sent));
      setJournal(parseJournal(kept));
      setDraft((typed) => typed || (half ?? ""));
      setLoaded(true);
    });
  }, []);

  // Coming back from watching a note arrive.
  const [seen, setSeen] = useState<string[] | null>(null);
  useFocusEffect(
    useCallback(() => {
      arrivalsSeen().then(setSeen);
      setNow(Date.now());
    }, []),
  );
  const arrival = useMemo(
    () => (seen ? arrivalToSee(notes, seen, now) : null),
    [notes, seen, now],
  );
  // Ride along with a note in the 3D universe, or be with it where it arrived. It is handed over
  // inside the phone.
  const follow = (id: string) =>
    router.push({ pathname: "/follow", params: { note: id } });

  // The distance of an open note counts up; everywhere else the time only needs to be about right.
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(
      () => setNow(Date.now()),
      stage === "sent" ? 1000 : 30_000,
    );
    return () => clearInterval(id);
  }, [stage]);

  const show = (next: Stage) => {
    Keyboard.dismiss();
    setStage(next);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const toDiary = () => {
    setEntry(null);
    setNote(null);
    setSending(null);
    show("diary");
  };

  // A milestone notification opens the note it is about, once, after the notes have loaded.
  const params = useLocalSearchParams<{ note?: string; opened?: string }>();
  const openedFrom = useRef<string | null>(null);
  useEffect(() => {
    const wanted = typeof params.note === "string" ? params.note : undefined;
    const key = `${params.opened ?? ""}:${wanted ?? ""}`;
    if (!wanted || openedFrom.current === key) return;
    const found = notes.find((n) => n.id === wanted);
    if (!found) return;
    openedFrom.current = key;
    setEntry(null);
    setNote(found);
    setStage("sent");
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [params.note, params.opened, notes]);

  const saveJournal = (next: JournalEntry[]) => {
    setJournal(next);
    AsyncStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(next)).catch(
      () => undefined,
    );
  };
  const saveNotes = (next: Note[]) => {
    setNotes(next);
    AsyncStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next))
      .then(() => {
        notesChanged();
        return refreshNoteMilestones();
      })
      .catch(() => undefined);
  };

  // Every page, newest first: the order they are read in and turned in.
  const pages = useMemo<Written[]>(
    () =>
      [
        ...journal.map((e) => ({ id: e.id, at: e.at, text: e.text, entry: e })),
        ...notes.map((n) => ({
          id: n.id,
          at: n.sentAt,
          text: n.text,
          note: n,
        })),
      ].sort((a, b) => b.at - a.at),
    [journal, notes],
  );
  const today = new Date(now).toDateString();
  const writtenToday = pages.some(
    (p) => new Date(p.at).toDateString() === today,
  );
  const writeLabel = draft.trim()
    ? "Carry on writing"
    : writtenToday
      ? "Write some more"
      : "Write today’s page";
  const open = (page: Written) => {
    setEntry(page.entry ?? null);
    setNote(page.note ?? null);
    show(page.entry ? "page" : "sent");
  };
  const openIndex = pages.findIndex((p) => p.id === (entry?.id ?? note?.id));
  const turn = (by: number) => {
    const page = openIndex < 0 ? undefined : pages[openIndex + by];
    return page ? () => open(page) : undefined;
  };

  // ── Writing ───────────────────────────────────────────────────────────────
  const words = entry ? changed : draft;
  /** Puts what is being written in the diary, and returns the page it became. */
  const keepWords = (): JournalEntry => {
    if (entry) {
      const next = withWords(journal, entry.id, changed);
      saveJournal(next);
      return next.find((e) => e.id === entry.id) ?? entry;
    }
    const page = newEntry(draft);
    saveJournal([page, ...journal]);
    saveDraft("");
    return page;
  };
  const keep = () => {
    if (!words.trim()) return;
    const page = keepWords();
    if (entry) {
      setEntry(page);
      show("page");
    } else toDiary();
  };
  /** Going back never loses words: today's are saved already, an older page keeps its changes. */
  const leaveWriting = () => {
    if (!entry) return toDiary();
    if (changed.trim()) keep();
    else show("page");
  };

  // Tapping Notes again while a page is open goes back to the diary.
  const onTab = useRef(toDiary);
  useEffect(() => {
    onTab.current = () => {
      if (stage === "write" && entry && changed.trim()) keepWords();
      toDiary();
    };
  });
  useEffect(
    () =>
      navigation.addListener("tabPress" as never, () => {
        if (navigation.isFocused()) onTab.current();
      }),
    [navigation],
  );

  // ── Sending ───────────────────────────────────────────────────────────────
  /** A short page goes as it is. A longer one is kept, and one line of it goes. */
  const sendPage = (text: string, from: Stage) => {
    if (text.trim().length <= MAX_NOTE_LINE) {
      setSending({ words: text.trim(), whole: true, from });
      show("where");
      return;
    }
    if (from === "write") setEntry(keepWords());
    show("line");
  };
  const send = () => {
    if (!sending || !to) return;
    const sent = newNote(sending.words, to);
    saveNotes([sent, ...notes]);
    if (sending.whole) {
      if (entry) saveJournal(withoutEntry(journal, entry.id));
      else saveDraft("");
    }
    setSending(null);
    setTo(null);
    setEntry(null);
    setNote(sent);
    setNow(Date.now());
    show("sent");
  };

  const startAim = async () => {
    if (!note) return;
    show("aim");
    setAim(null);
    const where = await findWhere();
    setAim(where ? aimAt(destinationOf(note), where, new Date()) : "none");
  };
  const lightDone = (sent: boolean) => {
    if (sent && note) {
      const marked = { ...note, light: true };
      setNote(marked);
      saveNotes(notes.map((n) => (n.id === marked.id ? marked : n)));
    }
    show("sent");
  };

  // Whether NOURI will say when each note passes a milestone; offered once a note is sent.
  const [milestonesOn, setMilestonesOn] = useState<boolean | null>(null);
  useEffect(() => {
    areNoteMilestonesOn().then(setMilestonesOn);
  }, []);
  const turnOnMilestones = async () => {
    setMilestonesOn(await setNoteMilestones(true).catch(() => false));
  };

  // ── Letting go ────────────────────────────────────────────────────────────
  const [letGone, setLetGone] = useState(false);
  useEffect(() => {
    if (!letGone) return;
    const id = setTimeout(() => setLetGone(false), 6000);
    return () => clearTimeout(id);
  }, [letGone]);

  const container = [styles.container, { backgroundColor: colors.background }];
  const sky = <StarField count={70} containerOpacity={0.35} />;

  if (stage === "write")
    return (
      <View style={container}>
        {sky}
        <WritingPage
          at={entry?.at ?? now}
          now={now}
          words={words}
          onWords={entry ? setChanged : saveDraft}
          older={!!entry}
          topPad={topPad}
          bottomPad={bottomPad}
          onKeep={keep}
          onSend={() => sendPage(words, "write")}
          onLeave={leaveWriting}
        />
      </View>
    );

  if (stage === "where" && sending)
    return (
      <View style={container}>
        {sky}
        <WhereTo
          words={sending.words}
          to={to}
          onTo={setTo}
          now={now}
          topPad={topPad}
          bottomPad={bottomPad}
          onSend={send}
          onBack={() => show(sending.from)}
        />
      </View>
    );

  return (
    <View style={container}>
      {sky}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          diary.column,
          { paddingTop: topPad, paddingBottom: bottomPad + 48 },
        ]}
      >
        {stage === "diary" && loaded && (
          <>
            {letGone && (
              <Text
                accessibilityLiveRegion="polite"
                style={[
                  diary.body,
                  styles.gone,
                  { color: colors.mutedForeground },
                ]}
              >
                {LET_GO_DONE}
              </Text>
            )}
            {arrival && (
              <Arrival note={arrival} onSee={() => follow(arrival.id)} />
            )}
            <Pressable
              onPress={() => show("write")}
              accessibilityRole="button"
              accessibilityLabel="Today's page"
              accessibilityHint="Opens it to write"
              style={styles.today}
            >
              <Text style={[diary.weekday, { color: colors.mutedForeground }]}>
                {weekdayOf(now)}
              </Text>
              <Text
                accessibilityRole="header"
                style={[diary.date, { color: colors.foreground }]}
              >
                {dayOf(now, now)}
              </Text>
              <Text
                numberOfLines={6}
                style={[
                  diary.words,
                  styles.prompt,
                  {
                    color: draft.trim()
                      ? colors.foreground
                      : colors.mutedForeground,
                  },
                ]}
              >
                {draft.trim() || "How was today? What is on your mind?"}
              </Text>
            </Pressable>
            {arrival ? (
              // One button at a time: first the note that has arrived.
              <TouchableOpacity
                onPress={() => show("write")}
                accessibilityRole="button"
                style={diary.tap}
              >
                <Text style={[diary.link, { color: colors.primary }]}>
                  {writeLabel}
                </Text>
              </TouchableOpacity>
            ) : (
              <SolidButton label={writeLabel} onPress={() => show("write")} />
            )}
            {pages.length === 0 && (
              <Text
                style={[
                  diary.small,
                  styles.kept,
                  { color: colors.mutedForeground },
                ]}
              >
                {KEPT_LINE}
              </Text>
            )}
            <DiaryPages pages={pages} now={now} onOpen={open} />
          </>
        )}

        {stage === "page" && entry && (
          <>
            <DiaryTop
              onBack={toDiary}
              turns={pages.length > 1}
              onEarlier={turn(1)}
              onLater={turn(-1)}
            />
            <KeptPage
              entry={entry}
              now={now}
              onChange={() => {
                setChanged(entry.text);
                show("write");
              }}
              onSend={() => sendPage(entry.text, "page")}
              onLetGo={() => {
                saveJournal(withoutEntry(journal, entry.id));
                toDiary();
              }}
            />
          </>
        )}

        {stage === "line" && entry && (
          <>
            <DiaryTop
              onBack={() => show("page")}
              backLabel="Back to this page"
            />
            <ChooseLine
              text={entry.text}
              onChoose={(line) => {
                setSending({ words: line, whole: false, from: "line" });
                show("where");
              }}
            />
          </>
        )}

        {stage === "sent" && note && (
          <>
            <DiaryTop
              onBack={toDiary}
              turns={pages.length > 1}
              onEarlier={turn(1)}
              onLater={turn(-1)}
            />
            <SentNote
              note={note}
              now={now}
              milestonesOn={milestonesOn}
              onMilestones={turnOnMilestones}
              seen={!!seen?.includes(note.id)}
              onFollow={() => follow(note.id)}
              onLight={startAim}
              onLetGo={() => {
                saveNotes(withoutNote(notes, note.id));
                setLetGone(true);
                toDiary();
              }}
            />
          </>
        )}

        {stage === "aim" && note && (
          <>
            <DiaryTop
              onBack={() => show("sent")}
              backLabel="Back to this page"
            />
            <AimLight note={note} aim={aim} onDone={lightDone} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gone: { marginBottom: 20 },
  today: { paddingTop: 8, paddingBottom: 24 },
  kept: { marginTop: 20 },
  prompt: { marginTop: 16 },
});
