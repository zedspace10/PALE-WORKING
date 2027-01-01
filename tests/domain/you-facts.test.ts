import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  bigKmWords,
  currentLap,
  knownWhenBorn,
  ordinal,
  SUN_FROM_CENTRE,
  withoutAbout,
  discoveryAtBirth,
  EXOPLANETS_KNOWN_BY_END_OF,
  GALAXY_NOTE,
  galaxyDistanceKm,
  kmSinceOpening,
} from "@/constants/youFacts";

import { noteWhereabouts } from "@/constants/notes";
import {
  CHILD_OFFSETS,
  fallToEarth,
  GALAXY_CROP,
  GALAXY_SUN_DEG,
  MILKY_WAY_LEVEL,
  shiftFrame,
  shortestTurn,
} from "@/constants/shiftZoom";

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

  it("is the galaxy, one number, the journey, a birthday if it is today, and the rest in rows", () => {
    const order = [
      "<YouAreHere",
      "<SinceYouOpened",
      "Begin your journey",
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

describe("The galaxy on You is where the journey begins", () => {
  it("hands over the same picture, in the same place, turned the same way", () => {
    const you = read("app/(tabs)/you.tsx");
    for (const given of ["g.x", "g.y - scrolled.current", "g.size", "g.angle"])
      expect(you).toContain(given);
    // The Sun is as far from the middle in both pictures, once one is drawn at the other's size.
    const [x, y] = CHILD_OFFSETS[MILKY_WAY_LEVEL];
    expect(Math.hypot(x, y) * GALAXY_CROP).toBeCloseTo(SUN_FROM_CENTRE, 3);
    const deg = (Math.atan2(x, -y) * 180) / Math.PI + 360;
    expect(deg).toBeCloseTo(GALAXY_SUN_DEG, 1);
  });

  it("falls into the dot, never past it", () => {
    const from = { x: 0, y: -320, scale: 1.08 };
    const size = 351;
    for (const turn of [-173, -40, 0, 90, 179]) {
      const fall = fallToEarth(size, from, turn);
      const last = fall.input.length - 1;
      expect([fall.x[0], fall.y[0]].map((n) => Math.round(n))).toEqual([
        0, -320,
      ]);
      expect(Math.abs(fall.x[last]) + Math.abs(fall.y[last])).toBeLessThan(
        1e-6,
      );
      expect(fall.scale[last]).toBe(1);
      let before = Infinity;
      fall.input.forEach((p, i) => {
        const a = (turn * (1 - p) * Math.PI) / 180;
        const { you } = shiftFrame(MILKY_WAY_LEVEL * (1 - p), size);
        const x =
          fall.x[i] +
          (you.x * Math.cos(a) - you.y * Math.sin(a)) * fall.scale[i];
        const y =
          fall.y[i] +
          (you.x * Math.sin(a) + you.y * Math.cos(a)) * fall.scale[i];
        const away = Math.hypot(x, y);
        expect(away).toBeLessThanOrEqual(before + 1e-6);
        before = away;
      });
    }
  });

  it("turns the short way round", () => {
    expect(shortestTurn(235, 62)).toBe(-173);
    expect(shortestTurn(235, 50)).toBe(175);
    expect(shortestTurn(235, 235)).toBe(0);
    expect(shortestTurn(350, 10)).toBe(20);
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
