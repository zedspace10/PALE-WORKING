import { describe, expect, it } from "vitest";

import { getMoonIllumination } from "@/constants/astronomy";
import { LOCATIONS } from "@/constants/cosmicData";
import { skyFor } from "@/constants/exploreSky";
import { DESTINATIONS } from "@/constants/notes";
import { OBSERVATORY_ENTRIES } from "@/constants/observatory";
import { getPlanetPosition } from "@/constants/planets";

// Reference positions from PyEphem (apparent, geocentric) for 8 December 2026, 22:00 UTC.
function separation(ra1: number, dec1: number, ra2: number, dec2: number) {
  const r = Math.PI / 180;
  const c =
    Math.sin(dec1 * r) * Math.sin(dec2 * r) +
    Math.cos(dec1 * r) * Math.cos(dec2 * r) * Math.cos((ra1 - ra2) * r);
  return Math.acos(Math.min(1, Math.max(-1, c))) / r;
}

describe("December 2026 fact check", () => {
  it("puts the inner planets within a third of a degree of a reference ephemeris", () => {
    const at = new Date("2026-12-08T22:00:00Z");
    const reference = {
      mercury: [242.008, -20.332],
      venus: [211.717, -10.353],
      mars: [157.478, 12.154],
    } as const;
    for (const [planet, [ra, dec]] of Object.entries(reference)) {
      const p = getPlanetPosition(planet as keyof typeof reference, at);
      expect(separation(p.ra, p.dec, ra, dec)).toBeLessThan(0.3);
    }
  });

  it("works out how much of the Moon is lit from its real position, not an average month", () => {
    // Moments where an average month was up to 11 points out.
    const cases: [string, number][] = [
      ["2027-03-15T20:00:00Z", 0.5193],
      ["2027-08-09T06:00:00Z", 0.5083],
      ["2026-12-24T12:00:00Z", 0.9962],
    ];
    for (const [iso, lit] of cases) {
      expect(Math.abs(getMoonIllumination(new Date(iso)) - lit)).toBeLessThan(
        0.015,
      );
    }
  });

  it("says a far northern place never rises for someone far enough south", () => {
    const andromeda = LOCATIONS.find((l) => l.id === "andromeda")!;
    const sky = skyFor(
      andromeda,
      { lat: -55, lng: -68 },
      new Date("2026-10-15T01:00:00Z"),
    );
    expect(sky.chip).toBe("Never rises here");
    expect(sky.line).toMatch(/further north/);
  });

  it("keeps the corrected lines", () => {
    const text = OBSERVATORY_ENTRIES.map((e) => e.reflection).join(" ");
    expect(text).toMatch(/half the width of the Moon in a lifetime/);
    expect(text).not.toMatch(/probably an ocean/);
    const neptune = DESTINATIONS.find((d) => d.id === "neptune")!;
    expect(neptune.line).toMatch(/in the Solar System/);
    expect(DESTINATIONS.find((d) => d.id === "sombrero")!.ly).toBe(30e6);
  });
});
