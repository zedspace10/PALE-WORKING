import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";

const page = readFileSync("assets/universe/universe.html", "utf8");

describe("the 3D universe packed inside the app", () => {
  it("holds everything it needs, so it opens nothing on the internet", () => {
    expect(
      /<(script|link|img|iframe)[^>]+(src|href)=["']?(https?:|\/)/i.test(page),
    ).toBe(false);
    expect(page.includes("assets.science.nasa.gov")).toBe(false);
    expect(page.includes("stellaraspace.com")).toBe(false);
    expect(/url\(["']?(https?:|\/)/.test(page)).toBe(false);
    expect(page.match(/data:image\/webp/g)?.length).toBeGreaterThanOrEqual(12);
  });

  it("is the app's version, with the way into the black hole and no website menus", () => {
    expect(page.includes("fall-in")).toBe(true);
    expect(page.includes("Take me somewhere")).toBe(true);
    expect(page.includes("Hide controls")).toBe(false);
  });

  it("stays a sensible size", () => {
    expect(statSync("assets/universe/universe.html").size).toBeLessThan(4e6);
  });
});
