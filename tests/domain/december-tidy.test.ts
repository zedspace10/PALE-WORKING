import { afterEach, describe, expect, it, vi } from "vitest";

import { isFullMoonNight } from "@/constants/astronomy";
import { eveningLine } from "@/constants/eveningLine";
import { momentFacts } from "@/constants/momentContent";
import { getEntryForDate, OBSERVATORY_ENTRIES } from "@/constants/observatory";
import { getMoonPhase } from "@/constants/starCatalog";

afterEach(() => vi.unstubAllEnvs());

const moonFact = (at: Date) =>
  momentFacts(at).find((fact) => fact.startsWith("The Moon"));

describe("the full Moon of 24 December 2026, 01:28 UK time", () => {
  it("is full on one night only", () => {
    const nights = [20, 21, 22, 23, 24, 25, 26].filter((d) =>
      isFullMoonNight(new Date(2026, 11, d, 20, 0)),
    );
    expect(nights).toEqual([23]);
    // Just after midnight it is still the same night.
    expect(isFullMoonNight(new Date(2026, 11, 24, 0, 30))).toBe(true);
  });

  it("is only called full on that day", () => {
    expect(moonFact(new Date(2026, 11, 22, 9))).toMatch(/growing each night/);
    expect(moonFact(new Date(2026, 11, 23, 9))).toBe(
      "The Moon is full tonight.",
    );
    expect(moonFact(new Date(2026, 11, 24, 9))).toMatch(
      /99% lit today, and shrinking each night/,
    );
    expect(moonFact(new Date(2026, 11, 25, 9))).toMatch(/shrinking each night/);
  });

  it("comes once in every cycle", () => {
    let count = 0;
    for (let d = 0; d < 365; d += 1) {
      if (isFullMoonNight(new Date(2027, 0, 1 + d, 20, 0))) count += 1;
    }
    expect([12, 13]).toContain(count);
  });

  it("names the phase within a day of the moment", () => {
    expect(getMoonPhase(new Date("2026-12-22T19:30:00Z"))).toBe(
      "Waxing Gibbous",
    );
    expect(getMoonPhase(new Date("2026-12-23T20:00:00Z"))).toBe("Full Moon");
    expect(getMoonPhase(new Date("2026-12-26T20:00:00Z"))).toBe(
      "Waning Gibbous",
    );
  });
});

describe("a planet that has not risen yet", () => {
  it("rises later, and is only out once it is up", () => {
    // Early evening on 22 December 2026, Jupiter is still below the horizon in Britain.
    const line = eveningLine(null, new Date(2026, 11, 22, 18, 30));
    expect(line).not.toBe("Jupiter is out tonight.");
    expect(eveningLine(null, new Date(2026, 11, 22, 23, 30))).toBe(
      "Jupiter is out tonight.",
    );
  });
});

describe("the Observatory", () => {
  it("has sixty places, and shows each once before any comes round again", () => {
    expect(OBSERVATORY_ENTRIES).toHaveLength(60);
    const seen = new Set<string>();
    for (let d = 0; d < 60; d += 1) {
      seen.add(getEntryForDate(new Date(2026, 11, 22 + d, 12)).id);
    }
    expect(seen.size).toBe(60);
  });

  it("changes at midnight in summer as well as winter", () => {
    // The tests run in UTC, which has no summer time, so borrow a place that does.
    vi.stubEnv("TZ", "Europe/London");
    expect(new Date(2027, 6, 10).getTimezoneOffset()).toBe(-60);
    for (const month of [0, 6]) {
      const late = getEntryForDate(new Date(2027, month, 10, 23, 59)).id;
      const next = getEntryForDate(new Date(2027, month, 11, 0, 1)).id;
      const noon = getEntryForDate(new Date(2027, month, 11, 12, 0)).id;
      expect(next).not.toBe(late);
      expect(next).toBe(noon);
    }
  });

  it("uses no dashes in what people read", () => {
    for (const e of OBSERVATORY_ENTRIES) {
      expect(`${e.locationDetail} ${e.distance} ${e.reflection}`).not.toMatch(
        /[-–—]/,
      );
    }
  });
});
