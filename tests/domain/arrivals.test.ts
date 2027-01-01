import fs from "node:fs";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import { arrivalToSee, parseSeen } from "@/constants/arrivals";
import { isArrival, milestonesFor } from "@/constants/noteMilestones";
import { destinationOf, newNote, travelSeconds } from "@/constants/notes";
import { universeStart } from "@/constants/universeStart";

vi.mock("@react-native-async-storage/async-storage", () => ({ default: {} }));
vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));
vi.mock("expo-notifications", () => ({ setNotificationHandler: vi.fn() }));

const now = Date.UTC(2027, 0, 1, 18);
const hour = 3_600_000;
const read = (p: string) =>
  fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

describe("a note arriving", () => {
  const mars = newNote("Hello, Mars.", "mars", now - 2 * hour);
  const venus = newNote("Hello, Venus.", "venus", now - 1 * hour);
  const vega = newNote("Hello, Vega.", "vega", now - 9 * hour);

  it("offers the latest arrival that has not been watched, and never one still on its way", () => {
    expect(arrivalToSee([vega, mars, venus], [], now)).toBe(venus);
    expect(arrivalToSee([vega, mars, venus], [venus.id], now)).toBe(mars);
    expect(arrivalToSee([vega], [], now)).toBeNull();
    const lands = travelSeconds(destinationOf(mars)) * 1000;
    expect(arrivalToSee([mars], [], mars.sentAt + lands - 1000)).toBeNull();
    expect(arrivalToSee([mars], [], mars.sentAt + lands + 1000)).toBe(mars);
  });

  it("reads what has been watched, whatever is on the phone", () => {
    expect(parseSeen('["a",1,"b"]')).toEqual(["a", "b"]);
    expect(parseSeen("not json")).toEqual([]);
    expect(parseSeen(null)).toEqual([]);
    expect(JSON.parse(universeStart([mars], mars.id, ["x"])).seen).toEqual([
      "x",
    ]);
  });

  it("opens the arrival itself from its notification, and only from that one", () => {
    const planned = milestonesFor({ ...mars, sentAt: now }, now);
    const last = planned.at(-1)!;
    expect(last.title).toBe("Your note has reached Mars");
    expect(isArrival(last.identifier)).toBe(true);
    expect(isArrival(milestonesFor(vega, now)[0].identifier)).toBe(false);
    expect(read("app/_layout.tsx")).toContain("isArrival(id)");
  });

  it("says in the universe that a note waiting there is imagined", () => {
    expect(read("assets/universe/universe.html")).toContain(
      "Your note waiting here is imagined",
    );
  });
});
