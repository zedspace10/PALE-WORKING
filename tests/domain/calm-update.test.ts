import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { eveningLine, isDarkOut } from "@/constants/eveningLine";

const london = { lat: 51.5, lng: -0.13 };
const read = (file: string) =>
  fs.readFileSync(path.resolve(process.cwd(), file), "utf8");

describe("the evening line on Home", () => {
  it("says nothing in daylight", () => {
    expect(eveningLine(london, new Date("2026-10-31T12:00:00Z"))).toBeNull();
  });

  it("names the Moon when it is up after dark", () => {
    // 30 October 2026, 9pm in London: a bright waning Moon in the east.
    expect(eveningLine(london, new Date("2026-10-30T21:00:00Z"))).toMatch(
      /^The Moon is up in the (east|north east|south east)\.$/,
    );
  });

  it("falls back to a planet without a location", () => {
    const line = eveningLine(null, new Date(2026, 9, 30, 21, 0));
    expect(line).toBe("Saturn is out tonight.");
    expect(isDarkOut(null, new Date(2026, 9, 30, 14, 0))).toBe(false);
  });
});

describe("first open and the Journal", () => {
  it("shows three quiet screens once, and never asks for anything", () => {
    const onboarding = read("components/Onboarding.tsx");
    const layout = read("app/_layout.tsx");
    expect(onboarding).toContain("A calm place to look up.");
    expect(onboarding).toContain("Nothing about you leaves this phone.");
    expect(onboarding).not.toMatch(/sign in|sign up|email|account\b(?! and)/i);
    expect(layout).toContain("<Onboarding onDone={finishOnboarding} />");
    expect(layout).toContain('"@pale_birthday"');
  });

  it("keeps writing inside Notes, with no separate Journal screen", () => {
    expect(
      fs.existsSync(path.resolve(process.cwd(), "app/(tabs)/journal.tsx")),
    ).toBe(false);
    const notes = read("components/NotesScreen.tsx");
    expect(notes).toContain("Keep it");
    expect(notes).toContain("Send it");
  });
});
