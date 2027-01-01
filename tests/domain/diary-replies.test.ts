import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import {
  ABOUT_REPLIES,
  DANGER_LINE,
  HELP_LINE,
  HELP_PLACES,
  moodOf,
  REPLIES,
  replyTo,
} from "@/constants/diaryReplies";
import { newEntry, pageDate, parseJournal } from "@/constants/journal";

const lines = Object.values(REPLIES).flat();

describe("What NOURI says back", () => {
  it("shows people to talk to whenever someone may be in danger", () => {
    for (const text of [
      "I want to die",
      "i dont want to be here anymore",
      "I don’t want to live like this",
      "Everyone would be better off without me",
      "thinking about suicide again",
      "I keep hurting myself",
      "there's no point in living",
      "I can't go on",
      "my dad hits me",
      "He hurts me when he drinks",
      "I had a great day but I still want to end it all",
    ]) {
      expect(moodOf(text), text).toBe("help");
      expect(replyTo(text).line).toBe(HELP_LINE);
    }
  });

  it("does not mistake ordinary words for danger or loss", () => {
    expect(moodOf("Stood on the hill to take it all in")).toBe("plain");
    expect(moodOf("I don't want to live in London forever")).toBe("plain");
    expect(moodOf("Spent the morning missing my bus")).toBe("plain");
    expect(moodOf("I am dying to see the new telescope")).toBe("plain");
  });

  it("hears the difference between kinds of day", () => {
    expect(moodOf("My nan passed away on Tuesday")).toBe("loss");
    expect(moodOf("I miss him. Laughed at his old photos, it was lovely")).toBe(
      "loss",
    );
    expect(moodOf("So stressed about my exams")).toBe("worry");
    expect(moodOf("Felt really lonely tonight")).toBe("lonely");
    expect(moodOf("I cried in the car")).toBe("sad");
    expect(moodOf("Had an argument with my boss, furious")).toBe("angry");
    expect(moodOf("Exhausted. Three sessions back to back")).toBe("tired");
    expect(moodOf("Such a good day with the kids")).toBe("good");
    expect(moodOf("Tired but so proud of us")).toBe("mixed");
    expect(moodOf("Went to the shop, then cooked")).toBe("plain");
  });

  it("never cheers at a good word that was turned round", () => {
    expect(moodOf("I am not happy")).toBe("sad");
    expect(moodOf("It wasn't a great day")).toBe("sad");
    expect(moodOf("I never feel proud of anything")).toBe("sad");
  });

  it("does not repeat itself until it has said everything", () => {
    const said: string[] = [];
    for (let i = 0; i < REPLIES.sad.length; i++) {
      const { line } = replyTo("I feel sad", said);
      expect(said).not.toContain(line);
      said.unshift(line);
    }
    expect(replyTo("I feel sad", said).line).toBe(said.at(-1));
  });

  it("keeps to its rules", () => {
    for (const line of [...lines, HELP_LINE, DANGER_LINE, ABOUT_REPLIES]) {
      expect(line).not.toMatch(/[–—]| - /);
      expect(line).not.toMatch(
        /\b(death|dead|die|dies|died|dying|supernova)\b/i,
      );
      expect(line).not.toMatch(
        /will be (fine|ok|okay|alright|better)|i understand|i know how|at least you|just a|insignificant|tiny|destiny|meant to be|star sign/i,
      );
    }
    // Loss is never answered with a fact about space.
    for (const line of REPLIES.loss)
      expect(line).not.toMatch(/earth|moon|sun|galax|star|universe|planet/i);
  });

  it("gives numbers that can be tapped", () => {
    expect(HELP_PLACES.map((p) => p.url)).toEqual([
      "tel:116123",
      "tel:988",
      "https://findahelpline.com",
    ]);
  });

  it("chooses on the phone and sends nothing", () => {
    const read = (f: string) =>
      fs.readFileSync(path.resolve(process.cwd(), f), "utf8");
    for (const f of [
      "constants/diaryReplies.ts",
      "components/SaidBack.tsx",
      "components/NotesScreen.tsx",
    ])
      expect(read(f)).not.toMatch(/fetch\(|XMLHttpRequest|axios/);
    // With replies off, someone in danger is still shown people to talk to.
    expect(read("components/NotesScreen.tsx")).toContain(
      'answers || reply.mood === "help"',
    );
  });
});

describe("The diary", () => {
  it("keeps what was said back with the entry", () => {
    const e = { ...newEntry("I feel sad"), reply: replyTo("I feel sad") };
    expect(parseJournal(JSON.stringify([e]))).toEqual([e]);
    const odd = { ...newEntry("x"), reply: { mood: "toString", line: "y" } };
    expect(parseJournal(JSON.stringify([odd]))[0].reply).toBeUndefined();
  });

  it("dates the page", () => {
    expect(pageDate(new Date(2027, 0, 1, 12).getTime())).toBe(
      "Friday 1 January",
    );
  });
});
