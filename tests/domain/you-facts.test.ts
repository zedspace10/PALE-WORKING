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
} from "@/constants/youFacts";
import {
  carriedIn,
  COSMIC_ADDRESS,
  groupedKm,
  moonThatNight,
  planetDirections,
  replaySeconds,
  ringFraction,
} from "@/constants/youJourney";
import { cleanFirstName } from "@/hooks/useFirstName";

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

  it("shows the galaxy, the discoveries and the share button", () => {
    expect(you).toContain("around the middle of the Milky Way");
    expect(you).toContain("knownWhenBorn(birthday)");
    expect(you).toContain("<BirthOrrery");
    expect(you).toContain("<MovingNow");
    expect(you).toContain("<BirthMoon");
    expect(you).toContain("<CosmicAddress");
    expect(you).toContain("<ShareYourNumbers");
  });

  it("keeps the notification switches by the things they are about", () => {
    const you = read("app/(tabs)/you.tsx");
    expect(you).not.toMatch(/Toggle/);
    expect(read("app/(tabs)/index.tsx")).toContain("<NightlyReminderToggle");
    expect(read("components/NotesScreen.tsx")).toContain(
      "<NoteMilestonesToggle",
    );
    expect(read("app/this-week.tsx")).toContain("<ThisWeekToggle />");
  });

  it("is measurement, never astrology", () => {
    for (const text of [
      you,
      facts,
      card,
      read("constants/youJourney.ts"),
      read("components/BirthOrrery.tsx"),
      read("components/YouSections.tsx"),
    ]) {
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

describe("The day you were born", () => {
  it("puts the planets where the planet tables say", () => {
    // Earth is opposite the Sun from where we see it: around the March equinox the Sun sits at
    // ecliptic longitude 0, so Earth is at about 180 degrees.
    const dirs = planetDirections(Date.UTC(2024, 2, 20, 12));
    expect((dirs.earth * 180) / Math.PI).toBeGreaterThan(175);
    expect((dirs.earth * 180) / Math.PI).toBeLessThan(185);
    // Birthdays before the tables begin still draw, held at the first date.
    expect(planetDirections(Date.UTC(1700, 0, 1)).earth).toBe(
      planetDirections(Date.UTC(1800, 0, 1)).earth,
    );
  });

  it("keeps the rings in order, squeezed but never crossing", () => {
    const order = [
      "mercury",
      "venus",
      "earth",
      "mars",
      "jupiter",
      "saturn",
      "uranus",
      "neptune",
    ] as const;
    for (let i = 1; i < order.length; i++)
      expect(ringFraction(order[i])).toBeGreaterThan(
        ringFraction(order[i - 1]),
      );
    expect(ringFraction("neptune")).toBe(1);
  });

  it("plays a lifetime in a few seconds", () => {
    expect(replaySeconds(0)).toBe(4);
    expect(replaySeconds(30)).toBeCloseTo(6.6);
    expect(replaySeconds(90)).toBe(9);
  });

  it("describes the Moon that night", () => {
    // 13 January 2025 was a full Moon and 29 March 2025 a new Moon (NASA moon phase tables).
    const full = moonThatNight(new Date(2025, 0, 13));
    expect(full.words).toBe("full");
    expect(full.lit).toBeGreaterThan(0.97);
    const fresh = moonThatNight(new Date(2025, 2, 29));
    expect(fresh.words).toMatch(/^new/);
    expect(fresh.lit).toBeLessThan(0.03);
    expect(moonThatNight(new Date(2025, 0, 8)).waxing).toBe(true);
  });
});

describe("Moving now", () => {
  it("counts about 30 km a second with Earth and 230 with the Sun", () => {
    const { aroundSunKm, aroundGalaxyKm } = carriedIn(10);
    expect(aroundSunKm).toBeCloseTo(297.8);
    expect(aroundGalaxyKm).toBe(2300);
    expect(groupedKm(1234567.4)).toBe("1,234,567");
  });
});

describe("Your address", () => {
  it("runs from Earth outwards with sourced figures", () => {
    expect(COSMIC_ADDRESS.map((l) => l.place)).toEqual([
      "Earth",
      "The Solar System",
      "The Orion Arm",
      "The Milky Way",
      "The Local Group",
      "Laniakea",
      "The observable universe",
    ]);
    expect(read("constants/youJourney.ts")).toMatch(/Tully et al\. 2014/);
  });

  it("keeps a first name short and tidy", () => {
    expect(cleanFirstName("  Zed  ")).toBe("Zed");
    expect(cleanFirstName("Mary   Ann")).toBe("Mary Ann");
    expect(cleanFirstName("x".repeat(40))).toHaveLength(30);
    expect(cleanFirstName("   ")).toBe("");
  });

  it("never puts the name on the shared picture", () => {
    expect(read("components/ShareYourNumbers.tsx")).not.toMatch(
      /useFirstName|firstName|\{name\}/,
    );
  });
});
