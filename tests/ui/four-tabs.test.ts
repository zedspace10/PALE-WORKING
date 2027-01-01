import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { eveningTitle } from "@/constants/eveningLine";
import { newNote } from "@/constants/notes";
import { moonTonight, planetsTonight } from "@/constants/skyTonight";
import { universeStart } from "@/constants/universeStart";

const read = (p: string) => readFileSync(p, "utf8");
const LONDON = { lat: 51.51, lng: -0.13 };
const NIGHT = new Date("2027-01-04T21:00:00Z");

describe("four tabs, each with one question to answer", () => {
  it("has Home, Universe, You and Notes, and nothing else", () => {
    const tabs = read("app/(tabs)/_layout.tsx");
    expect([...tabs.matchAll(/title: "(\w+)"/g)].map((m) => m[1])).toEqual([
      "Home",
      "Universe",
      "You",
      "Notes",
    ]);
    expect(readdirSync("app/(tabs)").sort()).toEqual([
      "_layout.tsx",
      "index.tsx",
      "notes.tsx",
      "universe.tsx",
      "you.tsx",
    ]);
  });

  it("only links to screens that exist", () => {
    const files = [
      ...readdirSync("app").map((f) => `app/${f}`),
      ...readdirSync("app/(tabs)").map((f) => `app/(tabs)/${f}`),
      ...readdirSync("components").map((f) => `components/${f}`),
    ].filter((f) => f.endsWith(".tsx"));
    for (const file of files)
      for (const [, to] of read(file).matchAll(
        /(?:push|replace|navigate|goBackOr|useGoBack)\((?:router, )?(?:\{\s*pathname: )?"(\/[^"]*)"/g,
      )) {
        const route = to === "/(tabs)" ? "/(tabs)/index" : to;
        expect(existsSync(`app${route}.tsx`), `${file} opens ${to}`).toBe(true);
      }
  });
});

describe("the cards on Home", () => {
  it("gives the weekly picture a frame, so it reaches every edge on a phone", () => {
    expect(read("components/PictureOfTheWeek.tsx")).toMatch(
      /<View style=\{StyleSheet\.absoluteFill\}>\s*<Image/,
    );
  });
});

describe("The Observatory", () => {
  it("leads with what is out, as a heading", () => {
    expect(eveningTitle(null, new Date("2027-01-04T12:00:00"))).toBeNull();
    const title = eveningTitle(LONDON, NIGHT);
    expect(title).toBeTruthy();
    expect(title).not.toMatch(/\.$/);
  });

  it("says where the planets are, the ones up now first", () => {
    const list = planetsTonight(LONDON, NIGHT);
    expect(list.length).toBeGreaterThan(1);
    const up = list.map((p) => p.line.startsWith("Up now."));
    expect([...up].sort((a, b) => Number(b) - Number(a))).toEqual(up);
    for (const p of planetsTonight(null, NIGHT))
      expect(p.line).not.toMatch(/Look /);
    expect(moonTonight(null, NIGHT)).toMatch(/^A .*% lit\.$/);
    expect(moonTonight(LONDON, NIGHT).length).toBeGreaterThan(20);
  });

  it("never asks for a location by itself", () => {
    expect(read("app/observatory.tsx")).not.toMatch(
      /expo-location|requestForeground/,
    );
  });
});

describe("the universe being ready before it is opened", () => {
  const screen = read("components/UniverseScreen.tsx");
  const behind = read("components/UniverseBehindTabs.tsx");

  it("lives beside the tabs, out of sight and out of the way until it is chosen", () => {
    expect(read("app/(tabs)/_layout.tsx")).toContain("<UniverseBehindTabs");
    expect(behind).toContain('pointerEvents={chosen ? "box-none" : "none"}');
    expect(behind).toContain("accessibilityElementsHidden={!chosen}");
    expect(behind).toContain("active={chosen && inFront}");
  });

  it("only plays music and only gives up while someone is looking at it", () => {
    expect(screen).toMatch(
      /if \(!active\) return;\s+setOpen\(true\);\s+startMusic/,
    );
    expect(screen).toContain("if (!active || flat) return;");
    expect(screen).toContain("paused={!active}");
  });
});

describe("following a note inside the app", () => {
  it("opens the universe rather than the website", () => {
    const notes = read("components/NotesScreen.tsx");
    expect(notes).not.toContain("noteLink");
    expect(notes).toContain('pathname: "/follow"');
  });

  it("hands over whatever was written without it being able to break out", () => {
    const text = '</script><script>alert(1)</script>\u2028 "quoted" `${x}`';
    const start = universeStart([newNote(text, "vega")], "abc");
    expect(start).not.toMatch(/[<\u2028\u2029]/);
    const back = JSON.parse(start);
    expect(back.follow).toBe("abc");
    expect(back.notes[0].text).toBe(newNote(text, "vega").text);
  });
});
