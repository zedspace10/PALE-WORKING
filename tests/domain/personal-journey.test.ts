import { describe, expect, it } from "vitest";

import { SHIFT_STAGES } from "@/constants/cosmicData";
import { personalJourneyLines } from "@/constants/personalJourney";

const now = new Date(2027, 0, 1, 13);

describe("The journey, told about you", () => {
  it("has a line for every stop, and leaves the last one quiet", () => {
    const lines = personalJourneyLines(new Date(1995, 8, 14), now);
    expect(lines).toHaveLength(SHIFT_STAGES.length);
    expect(lines.at(-1)).toBe("");
  });

  it("counts days, laps and light from the birthday", () => {
    const lines = personalJourneyLines(new Date(1995, 8, 14), now);
    // 14 September 1995 to 1 January 2027 is 11,432 days, and the day you are born is the first.
    expect(lines[0]).toBe("This is your 11,433rd day on Earth.");
    expect(lines[1]).toBe(
      "Earth has taken you around the Sun 31 times. That is about 29.4 billion km so far.",
    );
    expect(lines[2]).toContain("about 31 light years");
  });

  it("reads properly for a baby and a one year old", () => {
    const born = personalJourneyLines(now, now);
    expect(born[0]).toBe("This is your 1st day on Earth.");
    const baby = personalJourneyLines(new Date(2026, 9, 1), now);
    expect(baby[1]).toContain("for the first time");
    expect(baby[2]).toContain("less than one light year.");
    const one = personalJourneyLines(new Date(2025, 11, 20), now);
    expect(one[1]).toContain("around the Sun once.");
    expect(one[2]).toContain("about 1 light year.");
  });

  it("is short enough to read before the camera moves on", () => {
    for (const line of personalJourneyLines(new Date(1940, 1, 29), now))
      expect(line.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(23);
  });
});
