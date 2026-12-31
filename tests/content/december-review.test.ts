import { describe, expect, it } from "vitest";

import { LOCATIONS } from "@/constants/cosmicData";
import { lightLeftFor, lightWords } from "@/constants/exploreSky";
import { OBSERVATORY_ENTRIES } from "@/constants/observatory";
import { getSkyEvents } from "@/constants/skyEvents";

const text = (id: string) =>
  OBSERVATORY_ENTRIES.find((e) => e.id === id)?.reflection ?? "";

describe("the review of 31 December 2026", () => {
  it("keeps the corrected facts", () => {
    expect(text("neptune")).not.toContain("first night anyone looked");
    expect(text("valles-marineris")).toContain("about 450 km long");
    expect(text("great-red-spot")).not.toContain("without a break");
    const edge = OBSERVATORY_ENTRIES.filter((e) =>
      ["cosmic-background", "edge-observable"].includes(e.id),
    ).map((e) => e.distance);
    expect(new Set(edge).size).toBe(1);
  });

  it("gives a planet's light time for tonight, the same everywhere", () => {
    const now = new Date("2026-12-31T22:00:00Z");
    const mars = LOCATIONS.find((l) => l.id === "mars")!;
    expect(lightWords(mars, now)).toBe("8 minutes");
    expect(lightLeftFor(mars, now)).toContain("left about 8 minutes ago");
  });

  it("starts the equinox line with a capital", () => {
    const [event] = getSkyEvents(new Date("2027-03-20T12:00:00Z"), 51);
    expect(event.line).toMatch(/^The March equinox is around/);
  });
});
