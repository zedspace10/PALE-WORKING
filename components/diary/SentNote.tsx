import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { LetGo } from "@/components/diary/LetGo";
import { diary } from "@/components/diary/styles";
import { LightSignal } from "@/components/LightSignal";
import { SolidButton } from "@/components/SolidButton";
import { dayOf, timeOf, weekdayOf } from "@/constants/journal";
import {
  destinationOf,
  formatKm,
  hasArrived,
  heightWords,
  journeyWords,
  kmTravelled,
  LET_GO_ASK,
  progressWords,
  type Aim,
  type Note,
} from "@/constants/notes";
import { useColors } from "@/hooks/useColors";

interface Props {
  note: Note;
  now: number;
  /** Whether NOURI will say when it passes each milestone. Null until that is known. */
  milestonesOn: boolean | null;
  /** Whether its arrival has been watched. */
  seen: boolean;
  onMilestones: () => void;
  onFollow: () => void;
  onLight: () => void;
  onLetGo: () => void;
}

/** A page that was sent: what it says, and where it is now. */
export function SentNote({
  note,
  now,
  milestonesOn,
  seen,
  onMilestones,
  onFollow,
  onLight,
  onLetGo,
}: Props) {
  const colors = useColors();
  const dest = destinationOf(note);
  const justSent = now - note.sentAt < 10 * 60_000;
  const arrived = hasArrived(note, now);
  const link = (label: string, onPress: () => void) => (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      style={diary.tap}
    >
      <Text style={[diary.link, { color: colors.foreground }]}>{label}</Text>
    </TouchableOpacity>
  );
  const told = dest.planet
    ? "NOURI will tell you when it arrives."
    : `NOURI will tell you as it passes each milestone, and each year it travels${dest.ly <= 100 ? ", until it arrives" : ""}.`;
  return (
    <View>
      {!justSent && (
        <Text style={[diary.weekday, { color: colors.mutedForeground }]}>
          {weekdayOf(note.sentAt)}, {timeOf(note.sentAt)}
        </Text>
      )}
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          justSent ? diary.title : diary.date,
          { color: colors.foreground },
        ]}
      >
        {!justSent
          ? dayOf(note.sentAt, now)
          : arrived
            ? `It has reached ${dest.name}.`
            : "It has left Earth."}
      </Text>
      <Text
        selectable
        style={[diary.words, styles.words, { color: colors.foreground }]}
      >
        {note.text}
      </Text>
      <Text style={[diary.body, styles.far, { color: colors.mutedForeground }]}>
        {arrived
          ? `It reached ${dest.name} ${journeyWords(dest)} after you sent it.`
          : `It is ${formatKm(kmTravelled(note.sentAt, now))} away, ${progressWords(note, now)}, on its way to ${dest.name}. At the speed of light the journey takes ${journeyWords(dest)}.`}
      </Text>
      {note.light && (
        <Text
          style={[diary.body, styles.also, { color: colors.mutedForeground }]}
        >
          You also sent it as real light from your phone.
        </Text>
      )}
      <View style={styles.actions}>
        <SolidButton
          label={!arrived ? "Follow it" : seen ? "Visit it" : "See it arrive"}
          onPress={onFollow}
        />
        <View style={styles.more}>
          {!note.light && link("Send it with real light too", onLight)}
          {!arrived &&
            milestonesOn === false &&
            link(
              dest.planet
                ? "Tell me when it arrives"
                : "Tell me as it passes each milestone",
              onMilestones,
            )}
          {!arrived && milestonesOn === true && justSent && (
            <Text style={[diary.small, { color: colors.mutedForeground }]}>
              {told}
            </Text>
          )}
          <LetGo id={note.id} ask={LET_GO_ASK} onLetGo={onLetGo} />
        </View>
      </View>
    </View>
  );
}

/** Sending it as light from the phone: where to face, then the torch. */
export function AimLight({
  note,
  aim,
  onDone,
}: {
  note: Note;
  aim: Aim | null | "none";
  onDone: (sent: boolean) => void;
}) {
  const colors = useColors();
  const { name } = destinationOf(note);
  const words =
    aim === null
      ? `Finding ${name} in your sky…`
      : aim === "none"
        ? `Without your location NOURI cannot tell where ${name} is tonight. Point the phone straight up instead; the light will travel out among the stars all the same.`
        : aim.kind === "up"
          ? `Face ${aim.direction}, and point the phone ${heightWords(aim.alt)}. ${name} is there, whether or not you can see it.`
          : `${name} is below your horizon right now${
              aim.risesAt
                ? `, and rises at about ${aim.risesAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                : ""
            }. You can send the light then, or point it straight up now, and it will travel out among the stars all the same.`;
  return (
    <View style={styles.aim}>
      <Text style={[diary.words, { color: colors.foreground }]}>{words}</Text>
      {aim !== null && <LightSignal line={note.text} onDone={onDone} />}
    </View>
  );
}

const styles = StyleSheet.create({
  words: { marginTop: 20 },
  far: { marginTop: 32, fontVariant: ["lining-nums", "tabular-nums"] },
  also: { marginTop: 10 },
  actions: { marginTop: 24, gap: 12 },
  more: { alignItems: "flex-start" },
  aim: { gap: 20 },
});
