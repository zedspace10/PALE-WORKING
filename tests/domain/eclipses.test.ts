import { describe, expect, it } from "vitest";

import {
  eclipseNotice,
  LUNAR_ECLIPSES,
  SOLAR_ECLIPSES,
  sunCoveredFrom,
} from "@/constants/eclipses";

const LONDON = { lat: 51.51, lng: -0.13 };
const august = SOLAR_ECLIPSES.find((e) => e.at.startsWith("2027-08-02"))!;
const hm = (t: number) => new Date(t + 30_000).toISOString().slice(11, 16);

describe("eclipses", () => {
  it("agrees with the published figures for 2 August 2027", () => {
    // London 09:03 to 10:59 British Summer Time, 41.9% at 10:00.
    const london = sunCoveredFrom(august, LONDON)!;
    expect(hm(london.start)).toBe("08:03");
    expect(hm(london.most)).toBe("09:00");
    expect(hm(london.end)).toBe("09:59");
    expect(london.covered).toBeCloseTo(0.419, 2);
    expect(
      sunCoveredFrom(august, { lat: 53.48, lng: -2.24 })!.covered,
    ).toBeCloseTo(0.352, 2);
    expect(
      sunCoveredFrom(august, { lat: 55.86, lng: -4.25 })!.covered,
    ).toBeCloseTo(0.276, 2);
    // Luxor is close to the middle of the path.
    expect(sunCoveredFrom(august, { lat: 25.69, lng: 32.64 })!.covered).toBe(1);
    expect(sunCoveredFrom(august, { lat: -33.9, lng: 151.2 })).toBeNull();
  });

  it("speaks up in the week before, then stops", () => {
    expect(eclipseNotice(LONDON, new Date("2027-07-20T12:00:00Z"))).toBeNull();
    const before = eclipseNotice(LONDON, new Date("2027-07-30T12:00:00Z"))!;
    expect(before.line).toContain("On Monday 2 August, from where you are");
    expect(before.line).toContain("about 42% of the Sun");
    expect(before.safety).toContain("eclipse glasses");
    expect(eclipseNotice(LONDON, new Date("2027-08-02T11:00:00Z"))).toBeNull();
  });

  it("says nothing about an eclipse that cannot be seen from here", () => {
    const now = new Date("2027-07-30T12:00:00Z");
    expect(eclipseNotice({ lat: -33.9, lng: 151.2 }, now)).toBeNull();
    expect(eclipseNotice(null, now)?.line).toContain("Tonight's Sky");
  });

  it("knows when the Moon rises already in shadow", () => {
    const line = eclipseNotice(LONDON, new Date("2028-12-30T12:00:00Z"))!.line;
    expect(line).toContain("Tomorrow, the Moon rises at about");
    expect(line).toContain("deep red");
    expect(LUNAR_ECLIPSES).toHaveLength(6);
  });

  it("always comes with how to look safely, and no dashes", () => {
    for (const e of [...SOLAR_ECLIPSES, ...LUNAR_ECLIPSES]) {
      const day = new Date(Date.parse(e.at) - 26 * 3_600_000);
      for (const where of [LONDON, null, { lat: 40.7, lng: -74 }]) {
        const notice = eclipseNotice(where, day);
        if (!notice) continue;
        expect(notice.safety.length).toBeGreaterThan(20);
        expect(notice.line).not.toMatch(/[–—]|undefined|NaN/);
      }
    }
  });
});
