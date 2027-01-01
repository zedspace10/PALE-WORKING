import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  BIRTHDAY_BUDGET,
  BIRTHDAY_ID_PREFIX,
  planBirthdayReminders,
  refreshBirthdayReminders,
  setBirthdayReminders,
} from "@/constants/birthdayReminders";
import {
  ageOn,
  agesInWords,
  birthdayWords,
  comingWords,
  calendarDay,
  comingBirthdays,
  dateOfDay,
  shareWords,
  whenWords,
  WORLDS,
} from "@/constants/planetBirthdays";

const mocks = vi.hoisted(() => ({
  storage: new Map<string, string>(),
  pending: new Map<string, { title: string; body: string; date: Date }>(),
  granted: true,
}));
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(async (k: string) => mocks.storage.get(k) ?? null),
    setItem: vi.fn(
      async (k: string, v: string) => void mocks.storage.set(k, v),
    ),
  },
}));
vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));
vi.mock("expo-notifications", () => ({
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DATE: "date" },
  setNotificationHandler: vi.fn(),
  setNotificationChannelAsync: vi.fn(async () => undefined),
  getPermissionsAsync: vi.fn(async () => ({
    granted: mocks.granted,
    canAskAgain: true,
  })),
  requestPermissionsAsync: vi.fn(async () => ({ granted: mocks.granted })),
  getAllScheduledNotificationsAsync: vi.fn(async () =>
    [...mocks.pending.keys()].map((identifier) => ({ identifier })),
  ),
  cancelScheduledNotificationAsync: vi.fn(
    async (id: string) => void mocks.pending.delete(id),
  ),
  scheduleNotificationAsync: vi.fn(
    async (r: {
      identifier: string;
      content: { title: string; body: string };
      trigger: { date: Date };
    }) => {
      mocks.pending.set(r.identifier, { ...r.content, date: r.trigger.date });
      return r.identifier;
    },
  ),
}));

const born = new Date(1995, 5, 14);
const now = new Date(2026, 11, 31, 13, 30);
const world = (name: string) => WORLDS.find((w) => w.name === name)!;

describe("Your birthday on every planet", () => {
  it("counts the trips round the Sun each planet has made since you were born", () => {
    // 11,523 days: divided by each planet's own year.
    expect(calendarDay(now) - calendarDay(born)).toBe(11523);
    expect(WORLDS.map((w) => ageOn(w, born, now))).toEqual([
      130, 51, 31, 16, 2, 1,
    ]);
    expect(ageOn(world("Earth"), born, new Date(2027, 5, 13))).toBe(31);
    expect(ageOn(world("Earth"), born, new Date(2027, 5, 14))).toBe(32);
  });

  it("always has one coming, never more than a Mercury year away", () => {
    for (let i = 0; i < 1500; i++) {
      const day = new Date(2026, 0, 1 + i, 9);
      const [next] = comingBirthdays(born, day, 1);
      const left = next.day - calendarDay(day);
      expect(left).toBeGreaterThanOrEqual(0);
      expect(left).toBeLessThanOrEqual(88);
    }
  });

  it("comes in order, stays all day, and then moves on", () => {
    const list = comingBirthdays(born, now, 6);
    for (let i = 1; i < list.length; i++)
      expect(list[i].day).toBeGreaterThanOrEqual(list[i - 1].day);
    const [first, second] = list;
    const day = dateOfDay(first.day);
    const late = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23);
    expect(comingBirthdays(born, late, 1)[0]).toEqual(first);
    expect(whenWords(first.day, late)).toBe("today");
    const after = new Date(late.getTime() + 2 * 3_600_000);
    expect(comingBirthdays(born, after, 1)[0]).toEqual(second);
  });

  it("marks a billion seconds once, at the right time of life", () => {
    const billion = comingBirthdays(born, now, 8).find(
      (b) => b.id === "billion",
    )!;
    expect(billion.day - calendarDay(born)).toBe(11574);
    expect(
      comingBirthdays(born, new Date(2027, 5, 1), 8).some(
        (b) => b.id === "billion",
      ),
    ).toBe(false);
  });

  it("works for a new baby, a leap day and a very long life", () => {
    const baby = comingBirthdays(new Date(2026, 11, 30), now, 1)[0];
    expect([baby.id, baby.age]).toEqual(["Mercury", 1]);
    const leap = new Date(2000, 1, 29);
    expect(ageOn(world("Earth"), leap, new Date(2026, 2, 1))).toBe(26);
    expect(
      ageOn(world("Saturn"), new Date(1920, 0, 1), now),
    ).toBeGreaterThanOrEqual(3);
  });

  it("speaks plainly, and never of anyone's character or fate", () => {
    for (let i = 0; i < 800; i++) {
      const day = new Date(2026, 0, 1 + i, 9);
      const [next] = comingBirthdays(born, day, 1);
      const { title, line } = birthdayWords(next, day);
      expect(`${title} ${line}`).not.toMatch(
        /[–—]|undefined|NaN|\b(sign|zodiac|destiny|fate|horoscope|lucky)\b/i,
      );
    }
    expect(
      birthdayWords({ id: "Venus", age: 52, day: calendarDay(now) }, now),
    ).toEqual({
      title: "Happy birthday, on Venus",
      line: "You are 52 there today. A year on Venus is 225 Earth days.",
    });
  });
});

describe("A reminder on the day", () => {
  beforeEach(() => {
    mocks.storage.clear();
    mocks.pending.clear();
    mocks.granted = true;
    mocks.storage.set("@pale_birthday", born.toISOString());
  });

  it("is off until asked for, then sets only the next three, at ten in the morning", async () => {
    expect(await refreshBirthdayReminders(now)).toBe(0);
    expect(await setBirthdayReminders(true)).toBe(true);
    await refreshBirthdayReminders(now);
    const plan = planBirthdayReminders(born, now);
    expect(plan).toHaveLength(BIRTHDAY_BUDGET);
    expect([...mocks.pending.keys()].sort()).toEqual(
      plan.map((p) => p.identifier).sort(),
    );
    for (const p of plan) {
      expect(p.at.getHours()).toBe(10);
      expect(p.body).not.toMatch(/\bin \d+ days|tomorrow|will be/);
    }
  });

  it("moves with the birthday, and goes when it is removed or switched off", async () => {
    await setBirthdayReminders(true);
    const before = [...mocks.pending.keys()];
    mocks.storage.set("@pale_birthday", new Date(1980, 2, 3).toISOString());
    await refreshBirthdayReminders(now);
    for (const id of before) expect(mocks.pending.has(id)).toBe(false);
    mocks.pending.set("pale-note-x-sun", { title: "", body: "", date: now });
    mocks.storage.delete("@pale_birthday");
    await refreshBirthdayReminders(now);
    // Somebody else's reminder is never touched.
    expect([...mocks.pending.keys()]).toEqual(["pale-note-x-sun"]);
  });

  it("says no when the phone says no", async () => {
    mocks.granted = false;
    expect(await setBirthdayReminders(true)).toBe(false);
    expect(
      [...mocks.pending.keys()].filter((k) => k.startsWith(BIRTHDAY_ID_PREFIX)),
    ).toEqual([]);
  });
});

describe("Sharing it", () => {
  const read = (p: string) =>
    readFileSync(resolve(__dirname, "../..", p), "utf8");

  it("speaks as the person sharing, and is right for one and for many", () => {
    expect(shareWords({ id: "Venus", age: 52, day: 0 })).toEqual({
      title: "Today I turned 52 on Venus.",
      line: "A year there is 225 Earth days.",
    });
    expect(shareWords({ id: "Earth", age: 1, day: 0 }).line).toBe(
      "That is 1 lap of the Sun, on Earth.",
    );
    expect(shareWords({ id: "billion", age: 1, day: 0 }).title).toBe(
      "Today I am a billion seconds old.",
    );
  });

  it("says every age as one sentence, and leaves out planets with no birthday yet", () => {
    expect(agesInWords(born, now).join(" ")).toBe(
      "I am 31 on Earth, 130 on Mercury, 51 on Venus, 16 on Mars, 2 on Jupiter and 1 on Saturn.",
    );
    expect(agesInWords(new Date(2016, 0, 1), now).join(" ")).toMatch(
      /^I am 10 on Earth, 45 on Mercury, 17 on Venus and 5 on Mars\.$/,
    );
    expect(agesInWords(now, now)).toEqual(["I am 0 on Earth."]);
  });

  it("never puts the date of birth on the picture, and credits NASA", () => {
    const card = read("components/BirthdayCard.tsx");
    expect(card).not.toMatch(/toLocale|getDate|getFullYear|toISOString/);
    expect(card).toContain("{MILKY_WAY_CREDIT}");
  });

  it("says the next one in a single short line on ordinary days", () => {
    const now = new Date(2027, 0, 1, 12);
    const day = calendarDay(now);
    expect(comingWords({ id: "Mercury", age: 130, day: day + 4 }, now)).toBe(
      "Your birthday on Mercury is in 4 days",
    );
    expect(comingWords({ id: "Earth", age: 32, day: day + 1 }, now)).toBe(
      "Your birthday is tomorrow",
    );
    expect(comingWords({ id: "billion", age: 1, day: day + 12 }, now)).toBe(
      "A billion seconds old in 12 days",
    );
  });
});
