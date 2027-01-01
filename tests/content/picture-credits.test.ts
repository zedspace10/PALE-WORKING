import fs from "node:fs";
import { describe, expect, it } from "vitest";

import { ILLUSTRATION_NOTE, PHOTO_CREDITS } from "@/constants/pictureCredits";

describe("picture credits", () => {
  it("credits every real photograph to an agency or telescope team", () => {
    expect(PHOTO_CREDITS.length).toBeGreaterThan(0);
    for (const c of PHOTO_CREDITS) {
      expect(c.source.length).toBeGreaterThan(5);
      expect(["Public domain", "CC BY 4.0"]).toContain(c.licence);
      // Never a person alone (those are copyrighted).
      expect(c.credit).toMatch(/NASA|ESA|STScI|JPL|CSA/);
    }
  });

  it("credits the planet maps the illustrations are painted with", () => {
    expect(ILLUSTRATION_NOTE).toContain("Solar System Scope");
    expect(ILLUSTRATION_NOTE).toContain("CC BY 4.0");
    expect(ILLUSTRATION_NOTE).not.toMatch(/[\u2013\u2014]| - /);
  });

  it("shows the credits on the You tab", () => {
    expect(fs.readFileSync("app/(tabs)/you.tsx", "utf8")).toContain(
      "<PictureCredits />",
    );
  });
});
