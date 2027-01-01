import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  bigKmWords,
  currentLap,
  knownWhenBorn,
  ordinal,
  withoutAbout,
  discoveryAtBirth,
  EXOPLANETS_KNOWN_BY_END_OF,
  GALAXY_NOTE,
  galaxyDistanceKm,
  earthSpinKmS,
  earthSpinPerHour,
  kmAtStop,
  kmSinceOpening,
  yearFraction,
  YOU_STOPS,
} from "@/constants/youFacts";

import { noteWhereabouts } from "@/constants/notes";
import { zoomInto } from "@/constants/zoomInto";

const read = (p: string) =>
  readFileSync(resolve(__dirname, "../..", p), "utf8");

describe("Around the galaxy", () => {
  it("is the time since birth at the Sun's speed around the galaxy", () => {
    const born = new Date(1996, 0, 1);
    const now = new Date(2026, 0, 1);
    const km = galaxyDistanceKm(born, now);
    // About 30 years at 230 km/s.
    expect(km / 1e9).toBeGreaterThan(215);
    expect(km / 1e9).toBeLessThan(221);
    expect(bigKmWords(km)).toBe("about 218 billion");
    expect(bigKmWords(7.26e9)).toBe("about 7.3 billion");
    expect(galaxyDistanceKm(now, born)).toBe(0);
  });

  it("says plainly how the number is worked out", () => {
    expect(GALAXY_NOTE).toContain("230 km every second");
    expect(GALAXY_NOTE).toContain("230 million years");
    expect(GALAXY_NOTE).not.toMatch(/[–—]| - /);
  });
});

describe("What we knew when you were born", () => {
  it("counts the planets known by the end of the year before", () => {
    expect(discoveryAtBirth(new Date(1990, 5, 1))?.number).toBe("None");
    expect(discoveryAtBirth(new Date(1992, 5, 1))?.note).toContain(
      "the year you were born",
    );
    expect(discoveryAtBirth(new Date(1996, 5, 1))?.number).toBe("4");
    expect(discoveryAtBirth(new Date(2013, 5, 1))?.number).toBe("about 780");
    expect(discoveryAtBirth(new Date(2015, 5, 1))?.number).toBe("about 1,780");
    // Too recent for the comparison to say much.
    expect(discoveryAtBirth(new Date(2024, 5, 1))).toBeNull();
  });

  it("only ever grows, and agrees with NASA's milestones", () => {
    const years = Object.keys(EXOPLANETS_KNOWN_BY_END_OF).map(Number).sort();
    for (let i = 1; i < years.length; i++) {
      expect(EXOPLANETS_KNOWN_BY_END_OF[years[i]]).toBeGreaterThanOrEqual(
        EXOPLANETS_KNOWN_BY_END_OF[years[i - 1]],
      );
    }
    // NASA passed 5,000 in March 2022 and 6,000 in September 2025.
    expect(EXOPLANETS_KNOWN_BY_END_OF[2021]).toBeLessThan(5000);
    expect(EXOPLANETS_KNOWN_BY_END_OF[2022]).toBeGreaterThan(5000);
    expect(EXOPLANETS_KNOWN_BY_END_OF[2024]).toBeLessThan(6000);
    expect(EXOPLANETS_KNOWN_BY_END_OF[2025]).toBeGreaterThan(6000);
  });
});

describe("The You tab", () => {
  const you = read("app/(tabs)/you.tsx");
  const facts = read("constants/youFacts.ts");
  const card = read("components/ShareYourNumbers.tsx");

  it("opens on the galaxy, then how far you have moved, the journey, a birthday if it is today, and the rest in rows", () => {
    const order = [
      "<YouAreHere",
      "<SinceYouOpened",
      "<JourneyCard",
      "<BirthdayToday",
      "Your age on each planet",
      "Go back in time",
      "<ShareYourNumbers",
      "Reminders",
    ].map((part) =>
      you.indexOf(
        part,
        you.indexOf("return (\n    <View style={[styles.container"),
      ),
    );
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("counts up at the Sun's speed, and labels the galaxy as an illustration", () => {
    expect(kmSinceOpening(20_000)).toBe("4,600");
    expect(kmSinceOpening(0)).toBe("0");
    expect(kmSinceOpening(-50)).toBe("0");
    const hero = read("components/YouAreHere.tsx");
    expect(hero).toContain("You are here");
    expect(hero).toContain("Illustration: ${MILKY_WAY_CREDIT}");
    // Stands still for anyone who has asked their phone for less movement.
    expect(hero).toContain("useReducedMotion()");
  });

  it("says where each note has got to", () => {
    const sentAt = Date.UTC(2026, 11, 28);
    const to = (id: string) => ({ id: "a", text: "Hi", sentAt, to: id });
    expect(noteWhereabouts(to("sirius"), sentAt + 3_600_000)).toBe(
      "1.1 billion km from Earth, past Jupiter's orbit.",
    );
    expect(noteWhereabouts(to("mars"), sentAt + 86_400_000)).toBe(
      "It has arrived.",
    );
  });

  it("keeps every reminder switch in one place", () => {
    const page = read("app/reminders.tsx");
    for (const part of [
      "<NightlyReminderToggle",
      "<ThisWeekToggle",
      "areBirthdayRemindersOn",
      "<NoteMilestonesToggle",
    ])
      expect(page).toContain(part);
    for (const screen of [
      "app/(tabs)/you.tsx",
      "app/(tabs)/index.tsx",
      "components/NotesScreen.tsx",
      "app/this-week.tsx",
    ])
      expect(read(screen), screen).not.toMatch(/<\w*Toggle/);
  });

  it("is measurement, never astrology", () => {
    for (const text of [you, facts, card]) {
      expect(text).not.toMatch(
        /zodiac|star sign|horoscope|birth chart|your star|destiny|fate|personality|Aries|Taurus|Gemini|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces/i,
      );
    }
  });

  it("never puts the birthday itself on the shared picture", () => {
    expect(card).not.toMatch(
      /birthday\??:|: Date|toLocaleDateString|getFullYear/,
    );
  });
});

describe("Falling in: the Milky Way, the Sun, Earth", () => {
  it("counts each kind of movement at its own speed", () => {
    expect(YOU_STOPS).toEqual(["Milky Way", "Sun", "Earth"]);
    expect(kmAtStop(0, 20_000, 51.5)).toBe("4,600");
    expect(kmAtStop(1, 100_000, 51.5)).toBe("2,978");
    expect(kmAtStop(2, 10_000, 51.5)).toBe("2.9");
    expect(kmAtStop(2, 10_000, null)).toBe("4.6");
    expect(kmAtStop(1, -5, null)).toBe("0");
  });

  it("knows how fast Earth turns where you are", () => {
    // NASA gives about 1,670 km an hour at the equator.
    expect(earthSpinPerHour(0)).toBe("1,670");
    expect(earthSpinPerHour(51.5)).toBe("1,040");
    expect(earthSpinPerHour(-33.9)).toBe("1,390");
    expect(earthSpinKmS(90)).toBeCloseTo(0, 6);
  });

  it("lands exactly on the dot, and starts exactly where the picture was", () => {
    const dot = { x: 280, y: 180 };
    const to = { x: 195, y: 219 };
    const c = { x: 195, y: 214 };
    const z = zoomInto(0, 1, dot, to, c, 20);
    const last = z.input.length - 1;
    const where = (i: number) => ({
      x: c.x + z.scale[i] * (dot.x - c.x) + z.x[i],
      y: c.y + z.scale[i] * (dot.y - c.y) + z.y[i],
    });
    expect([z.x[0], z.y[0], z.scale[0]].map((n) => n + 0)).toEqual([0, 0, 1]);
    expect(where(last).x).toBeCloseTo(to.x, 6);
    expect(where(last).y).toBeCloseTo(to.y, 6);
    expect(z.scale[last] * z.same[last]).toBeCloseTo(1, 9);
    // The next picture arrives on top of the dot, wherever the dot has got to.
    for (let i = 0; i <= last; i++) {
      expect(to.x + z.awayX[i]).toBeCloseTo(where(i).x, 6);
      expect(to.y + z.awayY[i]).toBeCloseTo(where(i).y, 6);
    }
    // It never swings past: the dot only ever moves towards the middle.
    for (let i = 1; i <= last; i++)
      expect(where(i).x).toBeLessThanOrEqual(where(i - 1).x + 1e-9);
  });

  it("puts Earth somewhere sensible without a birthday, and never asks for a location", () => {
    expect(yearFraction(new Date(2026, 6, 2, 12))).toBeCloseTo(0.5, 2);
    const you = read("app/(tabs)/you.tsx");
    expect(you).toContain("useSkyContext()");
    expect(you).not.toMatch(/expo-location|requestForeground/);
  });
});

describe("This lap", () => {
  it("runs from the last birthday to the next", () => {
    const lap = currentLap(new Date(1996, 2, 14), new Date(2026, 10, 13, 12));
    expect(lap.number).toBe(31);
    expect(lap.daysIn).toBe(244);
    expect(lap.daysLeft).toBe(121);
    expect(lap.fraction).toBeCloseTo(244.5 / 365, 2);
    // On the birthday itself a new lap begins.
    expect(
      currentLap(new Date(1996, 2, 14), new Date(2026, 2, 14, 9)).number,
    ).toBe(31);
    expect(
      currentLap(new Date(1996, 2, 14), new Date(2026, 2, 13, 9)).number,
    ).toBe(30);
  });

  it("writes numbers the way a person would", () => {
    expect(ordinal(1)).toBe("1st");
    expect(ordinal(22)).toBe("22nd");
    expect(ordinal(13)).toBe("13th");
    expect(ordinal(31)).toBe("31st");
    expect(withoutAbout("about 28.8 billion")).toBe("28.8 billion");
  });

  it("says what was known the year you were born", () => {
    expect(knownWhenBorn(new Date(1980, 1, 1))).toBe(
      "Nobody had yet found a planet around another star.",
    );
    expect(knownWhenBorn(new Date(1996, 1, 1))).toBe(
      "We knew of 4 planets around other stars.",
    );
    expect(knownWhenBorn(new Date(2013, 1, 1))).toBe(
      "We knew of about 780 planets around other stars.",
    );
  });
});
