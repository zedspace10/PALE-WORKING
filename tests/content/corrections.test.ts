import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { OBSERVATORY_ENTRIES } from "@/constants/observatory";
import {
  getSourceAccessibilityLabel,
  SCIENTIFIC_SOURCES,
} from "@/constants/scientificContent";
import { STAR_CATALOG } from "@/constants/starCatalog";

function textFor(value: unknown): string {
  return JSON.stringify(value);
}

describe("audited scientific corrections", () => {
  it("corrects audited observatory and star claims", () => {
    const content = textFor(OBSERVATORY_ENTRIES);
    expect(content).toMatch(/nearest big galaxy/i);
    expect(content).toMatch(/has not yet reached the Oort Cloud/i);
    // The Sun circles the whole galaxy, not the central black hole.
    expect(content).toMatch(/circles the whole galaxy/i);
    expect(content).toMatch(/methane and ethane/i);
    expect(content).toMatch(/ocean of liquid water/i);
    expect(content).toMatch(/still disputed/i);
    expect(content).toMatch(/not the edge of the universe/i);
    expect(content).toMatch(/ordinary star in Cassiopeia/i);
    expect(content).not.toMatch(
      /window into another universe|forever hidden|infinite unknown/i,
    );

    const proxima = STAR_CATALOG.find(
      (star) => star.name === "Proxima Centauri",
    );
    const barnard = STAR_CATALOG.find((star) => star.name === "Barnard's Star");
    expect(proxima?.note).toMatch(/type M star.*roughly 4.2 light years/i);
    expect(barnard?.note).toMatch(/type M star.*roughly 5.9 light years/i);
    expect(textFor(STAR_CATALOG.map((star) => star.note))).not.toMatch(
      /prime candidate for planets with life|civilisation|confirmed planet|known planets/i,
    );
  });

  it("corrects audited Tonight's Sky copy", () => {
    const tonightSource = fs.readFileSync(
      path.resolve(process.cwd(), "app/tonight-sky.tsx"),
      "utf8",
    );
    expect(tonightSource).not.toMatch(
      /does not orbit the Sun|Double Cluster[^\n]+contains|one star that never moves|Scorpius is best seen in summer from the southern hemisphere|two trillion more galaxies|with your own eyes/i,
    );
    expect(tonightSource).toMatch(/common barycentre/);
    expect(tonightSource).toMatch(/neighbouring constellation Perseus/);
    expect(tonightSource).toMatch(/winter evenings in the southern hemisphere/);
  });

  it("builds an accessible source label", () => {
    expect(getSourceAccessibilityLabel(SCIENTIFIC_SOURCES.nasaBigBang)).toBe(
      "Open source: Big Bang Q&A, NASA Science",
    );
  });
});
