/**
 * Kept notes: things written in NOURI that stay on the phone. Nothing here leaves the device
 * unless the person chooses to send an entry out, when it becomes a note like any other.
 */

import { bigKmWords, galaxyDistanceKm } from "@/constants/youFacts";

export const JOURNAL_STORAGE_KEY = "@pale_journal";
/** What is half written on today's page, kept as it is typed so closing the app never loses it. */
export const DRAFT_STORAGE_KEY = "@pale_journal_draft";
/** Kept entries can run longer than a note, which travels as one line. */
export const MAX_JOURNAL_ENTRY = 2000;

export interface JournalEntry {
  id: string;
  text: string;
  /** When it was written, in milliseconds. */
  at: number;
}

export function newEntry(text: string, now = Date.now()): JournalEntry {
  return {
    id: `j${now.toString(36)}${Math.random().toString(36).slice(2, 8)}`,
    text: text.trim().slice(0, MAX_JOURNAL_ENTRY),
    at: now,
  };
}

/** The same page with its words changed. It keeps the day it was first written. */
export function withWords(
  entries: JournalEntry[],
  id: string,
  text: string,
): JournalEntry[] {
  return entries.map((e) =>
    e.id === id ? { ...e, text: text.trim().slice(0, MAX_JOURNAL_ENTRY) } : e,
  );
}

export function withoutEntry(
  entries: JournalEntry[],
  id: string,
): JournalEntry[] {
  return entries.filter((e) => e.id !== id);
}

/**
 * Reads kept entries back. Entries from NOURI's earlier Journal (same storage, a `date` string
 * instead of `at`) are read too, so nothing anyone wrote then is lost.
 */
export function parseJournal(raw: string | null): JournalEntry[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    const out: JournalEntry[] = [];
    for (const e of value) {
      if (!e || typeof e.id !== "string" || typeof e.text !== "string") {
        continue;
      }
      const at =
        typeof e.at === "number"
          ? e.at
          : typeof e.date === "string"
            ? Date.parse(e.date)
            : NaN;
      if (!Number.isFinite(at) || !e.text.trim()) continue;
      out.push({ id: e.id, text: e.text, at });
    }
    return out.sort((a, b) => b.at - a.at);
  } catch {
    return [];
  }
}

/** "Friday": the small line over the date. */
export function weekdayOf(at: number): string {
  return new Date(at).toLocaleDateString("en-GB", { weekday: "long" });
}

/** "1 January", and the year as well once it is not this one. */
export function dayOf(at: number, now: number): string {
  const when = new Date(at);
  return when.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    ...(when.getFullYear() !== new Date(now).getFullYear()
      ? { year: "numeric" }
      : {}),
  });
}

/** "21:40" */
export function timeOf(at: number): string {
  return new Date(at).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export interface DiaryDay<T> {
  key: string;
  /** "28" */
  date: string;
  /** "Mon" */
  weekday: string;
  pages: T[];
}
export interface DiaryMonth<T> {
  /** "January", or "December 2026" once it is not this year. */
  name: string;
  days: DiaryDay<T>[];
}

/** Lays pages out the way a diary does: by month, then by day, newest first. */
export function diaryMonths<T extends { at: number }>(
  pages: T[],
  now: number,
): DiaryMonth<T>[] {
  const thisYear = new Date(now).getFullYear();
  const months: DiaryMonth<T>[] = [];
  for (const page of [...pages].sort((a, b) => b.at - a.at)) {
    const when = new Date(page.at);
    const name = when.toLocaleDateString("en-GB", {
      month: "long",
      ...(when.getFullYear() !== thisYear ? { year: "numeric" } : {}),
    });
    let month = months.at(-1);
    if (month?.name !== name) months.push((month = { name, days: [] }));
    const key = when.toDateString();
    let day = month.days.at(-1);
    if (day?.key !== key) {
      day = {
        key,
        date: String(when.getDate()),
        weekday: when.toLocaleDateString("en-GB", { weekday: "short" }),
        pages: [],
      };
      month.days.push(day);
    }
    day.pages.push(page);
  }
  return months;
}

/** How far the Sun has carried the person around the galaxy since a page was written. */
export function carriedSince(at: number, now: number): string | null {
  if (now - at < 2 * 3_600_000) return null;
  const km = galaxyDistanceKm(new Date(at), new Date(now));
  return `Since you wrote this, you have come ${bigKmWords(km)} km around the Milky Way.`;
}

/** The sentences on a page that are short enough to travel as a note. */
export function linesToSend(text: string, max: number): string[] {
  const lines = text
    .split(/(?<=[.!?…]["'’”)]*)\s+|\n+/u)
    .map((s) => s.trim())
    .filter((s) => /[\p{L}\p{N}]/u.test(s));
  return [...new Set(lines)].filter((s) => s.length <= max);
}

export const KEPT_LINE =
  "What you write stays on this phone, unless you send it to the stars.";
export const LET_GO_KEPT_ASK =
  "Let this go? It will be deleted from your phone for good.";
export const CHOOSE_A_LINE =
  "A note to the stars is one short line. The page itself stays in your diary.";
export const TOO_LONG_TO_SEND = (max: number) =>
  `Every sentence here is longer than ${max} characters, which is as much as a note can carry. Write a shorter line and send that.`;
