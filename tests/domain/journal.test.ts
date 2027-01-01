import { describe, expect, it } from "vitest";

import {
  carriedSince,
  CHOOSE_A_LINE,
  dayOf,
  diaryMonths,
  KEPT_LINE,
  LET_GO_KEPT_ASK,
  linesToSend,
  MAX_JOURNAL_ENTRY,
  newEntry,
  parseJournal,
  timeOf,
  TOO_LONG_TO_SEND,
  weekdayOf,
  withoutEntry,
  withWords,
} from "@/constants/journal";

const now = Date.parse("2026-11-06T14:00:00Z");

describe("Kept entries", () => {
  it("trims, caps the length and keeps the time it was written", () => {
    const e = newEntry("  a thought  ", now);
    expect(e.text).toBe("a thought");
    expect(e.at).toBe(now);
    expect(newEntry("x".repeat(MAX_JOURNAL_ENTRY + 50), now).text).toHaveLength(
      MAX_JOURNAL_ENTRY,
    );
  });

  it("reads only well formed entries back from the phone", () => {
    const good = newEntry("kept", now);
    expect(parseJournal(JSON.stringify([good, { id: 1 }, null]))).toEqual([
      good,
    ]);
    expect(parseJournal("not json")).toEqual([]);
    expect(parseJournal(null)).toEqual([]);
  });

  it("brings back entries from the earlier Journal instead of losing them", () => {
    const old = [
      {
        id: "old1",
        date: "2026-03-01T21:00:00.000Z",
        text: "First night with NOURI.",
        moonPhase: "Waxing crescent",
      },
    ];
    expect(parseJournal(JSON.stringify(old))).toEqual([
      {
        id: "old1",
        text: "First night with NOURI.",
        at: Date.parse("2026-03-01T21:00:00.000Z"),
      },
    ]);
  });

  it("removes only the one let go", () => {
    const a = newEntry("a", now);
    const b = newEntry("b", now + 1);
    expect(withoutEntry([a, b], a.id)).toEqual([b]);
  });

  it("changes the words of one page and leaves its day alone", () => {
    const a = newEntry("a", now);
    const b = newEntry("b", now + 1);
    expect(withWords([a, b], a.id, "  better  ")).toEqual([
      { ...a, text: "better" },
      b,
    ]);
  });

  it("dates a page, with the year only once it is another one", () => {
    const at = new Date(2027, 0, 1, 21, 5).getTime();
    expect(weekdayOf(at)).toBe("Friday");
    expect(dayOf(at, at)).toBe("1 January");
    expect(dayOf(at, new Date(2028, 0, 1).getTime())).toBe("1 January 2027");
    expect(timeOf(at)).toBe("21:05");
  });

  it("lays pages out by month and day, newest first, losing none", () => {
    const at = (y: number, m: number, d: number, h = 9) =>
      new Date(y, m, d, h).getTime();
    const pages = [
      { id: "old", at: at(2026, 11, 28) },
      { id: "late", at: at(2026, 11, 28, 22) },
      { id: "new", at: at(2027, 0, 2) },
      { id: "before", at: at(2026, 0, 2) },
    ];
    const months = diaryMonths(pages, at(2027, 0, 3));
    expect(months.map((m) => m.name)).toEqual([
      "January",
      "December 2026",
      "January 2026",
    ]);
    expect(months[1].days).toHaveLength(1);
    expect(months[1].days[0]).toMatchObject({ date: "28", weekday: "Mon" });
    expect(months[1].days[0].pages.map((p) => p.id)).toEqual(["late", "old"]);
    expect(months.flatMap((m) => m.days.flatMap((d) => d.pages))).toHaveLength(
      4,
    );
  });

  it("says how far the Sun has carried you since a page, from 230 km a second", () => {
    expect(carriedSince(now - 60_000, now)).toBeNull();
    // 4 days of 86,400 seconds at 230 km/s is 79.5 million km.
    expect(carriedSince(now - 4 * 86_400_000, now)).toBe(
      "Since you wrote this, you have come about 79 million km around the Milky Way.",
    );
  });

  it("offers the lines of a long page that are short enough to send", () => {
    const long = "x".repeat(121) + ".";
    expect(
      linesToSend(
        `Ran 3.5 km. “We did it!” ${long}\nRain all day\n...\nRan 3.5 km.`,
        120,
      ),
    ).toEqual(["Ran 3.5 km.", "“We did it!”", "Rain all day"]);
    expect(linesToSend(long, 120)).toEqual([]);
  });

  it("uses plain words with no dashes", () => {
    for (const line of [
      KEPT_LINE,
      LET_GO_KEPT_ASK,
      CHOOSE_A_LINE,
      TOO_LONG_TO_SEND(120),
    ]) {
      expect(line).not.toMatch(/[–—]| - /);
    }
  });
});
