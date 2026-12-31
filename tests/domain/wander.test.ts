import { describe, expect, it } from "vitest";

import {
  FILM_LINES,
  FILM_SECONDS,
  LIGHT_AT_SECONDS,
  lineIndexAt,
} from "@/constants/blackHole";
import {
  restingLevel,
  spotAt,
  WANDER_LEVELS,
  zoomAfterDrag,
  zoomAfterPinch,
} from "@/constants/wander";

describe("wandering by yourself", () => {
  it("has a picture for each level, and something to say about everything in it", () => {
    expect(WANDER_LEVELS).toHaveLength(5);
    for (const level of WANDER_LEVELS) {
      expect(level.title && level.line && level.hint).toBeTruthy();
      for (const spot of level.spots) {
        expect(spot.line.length, spot.name).toBeGreaterThan(20);
        expect(Math.hypot(spot.x, spot.y)).toBeLessThan(0.5);
      }
    }
  });

  it("travels out when dragged up or pinched closed, and never past the ends", () => {
    expect(zoomAfterDrag(1, -320, 800)).toBeCloseTo(2);
    expect(zoomAfterDrag(0, 400, 800)).toBe(0);
    expect(zoomAfterDrag(4, -400, 800)).toBe(4);
    expect(zoomAfterPinch(1, 200, 100)).toBeGreaterThan(1.4);
    expect(zoomAfterPinch(1, 100, 200)).toBeLessThan(0.6);
    expect(zoomAfterPinch(2, 0, 100)).toBe(2);
  });

  it("comes to rest where the movement was heading", () => {
    expect(restingLevel(1.25, 1, 0)).toBe(2);
    expect(restingLevel(0.75, 1, 0)).toBe(0);
    expect(restingLevel(1.05, 1, 0)).toBe(1);
    expect(restingLevel(3.9, 3, -3)).toBe(4);
  });

  it("finds what was tapped, and only near it", () => {
    for (const [i, level] of WANDER_LEVELS.entries())
      for (const s of level.spots)
        expect(spotAt(i, s.x * 370, s.y * 370, 370)?.name).toBe(s.name);
    expect(spotAt(2, 0, 0, 370)?.blackHole).toBe(true);
    expect(spotAt(2, 170, -170, 370)).toBeNull();
  });
});

describe("the black hole film", () => {
  it("shows one line at a time, all inside the film", () => {
    FILM_LINES.forEach((l, i) => {
      expect(l.to).toBeGreaterThan(l.from + 4);
      expect(l.to).toBeLessThan(FILM_SECONDS);
      if (i) expect(l.from).toBeGreaterThan(FILM_LINES[i - 1].to);
      expect(lineIndexAt(l.from)).toBe(i);
    });
    expect(lineIndexAt(0)).toBe(-1);
  });

  it("says plainly that the white hole is imagined, once the light has come", () => {
    const after = FILM_LINES.filter((l) => l.from > LIGHT_AT_SECONDS);
    expect(after.map((l) => l.text).join(" ")).toContain(
      "Nobody has ever seen",
    );
  });
});
