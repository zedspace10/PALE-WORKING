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

  it("follows the light from the day you were born", () => {
    const lines = personalJourneyLines(new Date(1995, 8, 14), now);
    // 14 September 1995 to 1 January 2027 is 11,432 days, and the day you are born is the first.
    expect(lines[0]).toBe(
      "This is your 11,433rd day on Earth, and your 32nd trip around the Sun.",
    );
    expect(lines[1]).toContain("On the day you were born, light left Earth.");
    expect(lines[2]).toContain("about 31 light years away now");
  });

  it("reads properly for a baby and a one year old", () => {
    const born = personalJourneyLines(now, now);
    expect(born[0]).toBe(
      "This is your 1st day on Earth, and your 1st trip around the Sun.",
    );
    const baby = personalJourneyLines(new Date(2026, 9, 1), now);
    expect(baby[2]).toContain("less than one light year away now");
    const one = personalJourneyLines(new Date(2025, 11, 20), now);
    expect(one[2]).toContain("about 1 light year away now");
  });

  it("is short enough to read before the camera moves on", () => {
    for (const line of personalJourneyLines(new Date(1940, 1, 29), now))
      expect(line.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(23);
  });
});
