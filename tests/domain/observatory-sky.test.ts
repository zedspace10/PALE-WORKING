import { describe, expect, it } from "vitest";

import { OBSERVATORY_ENTRIES } from "@/constants/observatory";
import { observatoryTonight } from "@/constants/observatorySky";

const LONDON = { lat: 51.51, lng: -0.13 };
const NOW = new Date("2027-01-04T21:00:00Z");

describe("tonight's Observatory entry in the sky", () => {
  it("says where to look, or that it cannot be seen", () => {
    expect(observatoryTonight("betelgeuse", LONDON, NOW)).toMatch(/^Look /);
    expect(observatoryTonight("orion-nebula", LONDON, NOW)).toContain(
      "Binoculars will help.",
    );
    expect(observatoryTonight("alpha-centauri", LONDON, NOW)).toContain(
      "never rises from where you are",
    );
    expect(observatoryTonight("titan", LONDON, NOW)).toContain("Saturn");
  });

  it("stays quiet about things nobody can see, and without a location", () => {
    expect(observatoryTonight("kepler-442b", LONDON, NOW)).toBeNull();
    expect(observatoryTonight("betelgeuse", null, NOW)).toBeNull();
  });

  it("never prints anything broken for any entry, all year", () => {
    for (const e of OBSERVATORY_ENTRIES)
      for (let m = 0; m < 12; m++) {
        const line = observatoryTonight(
          e.id,
          LONDON,
          new Date(Date.UTC(2027, m, 15, 20)),
        );
        if (line) expect(line).not.toMatch(/undefined|NaN|[–—]/);
      }
  });
});
