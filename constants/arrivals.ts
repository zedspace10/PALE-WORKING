import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  hasArrived,
  travelSeconds,
  destinationOf,
  type Note,
} from "@/constants/notes";

/** The notes whose arrival has been watched, kept on the phone. */
export const ARRIVALS_SEEN_KEY = "@pale_arrivals_seen";

export function parseSeen(raw: string | null): string[] {
  try {
    const value = JSON.parse(raw ?? "[]");
    return Array.isArray(value)
      ? value.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export async function arrivalsSeen(): Promise<string[]> {
  return parseSeen(
    await AsyncStorage.getItem(ARRIVALS_SEEN_KEY).catch(() => null),
  );
}

export async function markArrivalSeen(id: string): Promise<void> {
  const seen = await arrivalsSeen();
  if (seen.includes(id)) return;
  await AsyncStorage.setItem(
    ARRIVALS_SEEN_KEY,
    JSON.stringify([...seen, id]),
  ).catch(() => undefined);
}

/** The note that most recently got there and has not been watched arriving, if there is one. */
export function arrivalToSee(
  notes: Note[],
  seen: string[],
  now: number,
): Note | null {
  const at = (n: Note) => n.sentAt + travelSeconds(destinationOf(n)) * 1000;
  return (
    notes
      .filter((n) => !seen.includes(n.id) && hasArrived(n, now))
      .sort((a, b) => at(b) - at(a))[0] ?? null
  );
}
