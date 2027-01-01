/**
 * Your birthday, on every planet. A birthday is one more trip round the Sun, and each planet takes its
 * own time over that, so there is always one coming up. All worked out on the phone from the birthday.
 */

const DAY_MS = 86_400_000;

export interface World {
  name: string;
  /** One full trip round the Sun, measured against the stars, in Earth days. */
  days: number;
  /** That same trip, as a person would say it. */
  year: string;
}

/** The planets people have always been able to see for themselves, from the Sun outwards. */
export const WORLDS: World[] = [
  { name: "Mercury", days: 87.969, year: "88 Earth days" },
  { name: "Venus", days: 224.701, year: "225 Earth days" },
  { name: "Earth", days: 365.2422, year: "365 days" },
  { name: "Mars", days: 686.98, year: "687 Earth days" },
  { name: "Jupiter", days: 4332.589, year: "about 12 Earth years" },
  { name: "Saturn", days: 10759.22, year: "about 29 Earth years" },
];

/** A thousand million seconds is 11,574 days: a little under 31 years and 9 months. */
const BILLION_SECONDS_DAYS = 1e9 / 86_400;

export interface PlanetBirthday {
  /** "Venus", or "billion" for the day someone is a billion seconds old. */
  id: string;
  age: number;
  /** Calendar day, so clocks going forward or back never move it. */
  day: number;
}

/** Counts whole calendar days, whatever the clocks are doing. */
export function calendarDay(d: Date): number {
  return Math.round(
    Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS,
  );
}

export function dateOfDay(day: number): Date {
  const u = new Date(day * DAY_MS);
  return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate());
}

function birthdayOn(world: World, birthday: Date, age: number): number {
  // Earth's is the date on the calendar, not a count of days.
  if (world.name === "Earth")
    return calendarDay(
      new Date(
        birthday.getFullYear() + age,
        birthday.getMonth(),
        birthday.getDate(),
      ),
    );
  return calendarDay(birthday) + Math.round(age * world.days);
}

/** How many birthdays someone has had on this planet. */
export function ageOn(world: World, birthday: Date, now: Date): number {
  const today = calendarDay(now);
  let age = Math.max(
    0,
    Math.floor((today - calendarDay(birthday)) / world.days) - 1,
  );
  while (birthdayOn(world, birthday, age + 1) <= today) age++;
  return age;
}

/** Birthdays from today on, soonest first. Today's counts as today, all day. */
export function comingBirthdays(
  birthday: Date,
  now: Date,
  count: number,
): PlanetBirthday[] {
  const today = calendarDay(now);
  const out: PlanetBirthday[] = [];
  for (const world of WORLDS) {
    let age = ageOn(world, birthday, now);
    if (age < 1 || birthdayOn(world, birthday, age) < today) age++;
    for (let i = 0; i < count; i++)
      out.push({
        id: world.name,
        age: age + i,
        day: birthdayOn(world, birthday, age + i),
      });
  }
  const billion = calendarDay(birthday) + Math.round(BILLION_SECONDS_DAYS);
  if (billion >= today) out.push({ id: "billion", age: 1, day: billion });
  return out.sort((a, b) => a.day - b.day).slice(0, count);
}

function dayWords(day: number, today: number): string {
  const d = dateOfDay(day);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    ...(d.getFullYear() !== dateOfDay(today).getFullYear()
      ? { year: "numeric" }
      : {}),
  });
}

/** "in 23 days, on 23 January". */
export function whenWords(day: number, now: Date): string {
  const today = calendarDay(now);
  const left = day - today;
  if (left <= 0) return "today";
  if (left === 1) return "tomorrow";
  return `in ${left} days, on ${dayWords(day, today)}`;
}

export interface BirthdayWords {
  title: string;
  line: string;
}

/** One short line on the You tab for the next one, on any day but the day itself. */
export function comingWords(b: PlanetBirthday, now: Date): string {
  const left = b.day - calendarDay(now);
  const when = left <= 1 ? "tomorrow" : `in ${left} days`;
  if (b.id === "billion") return `A billion seconds old ${when}`;
  if (b.id === "Earth") return `Your birthday is ${when}`;
  return `Your birthday on ${b.id} is ${when}`;
}

/** What the You tab says on the day, and when the ages are opened. */
export function birthdayWords(b: PlanetBirthday, now: Date): BirthdayWords {
  const when = whenWords(b.day, now);
  const isToday = when === "today";
  const When = when[0].toUpperCase() + when.slice(1);
  if (b.id === "billion")
    return isToday
      ? {
          title: "A billion seconds old",
          line: "Today, give or take a day. It happens to everyone once, at about 31 years and 8 months.",
        }
      : {
          title: "A billion seconds old",
          line: `${When}, give or take a day.`,
        };
  if (b.id === "Earth")
    return isToday
      ? {
          title: "Happy birthday",
          line: `You are ${b.age} today, and starting another lap of the Sun.`,
        }
      : { title: "Your birthday", line: `${When}. You will be ${b.age}.` };
  const world = WORLDS.find((w) => w.name === b.id)!;
  const why = `A year on ${b.id} is ${world.year}.`;
  return isToday
    ? {
        title: `Happy birthday, on ${b.id}`,
        line: `You are ${b.age} there today. ${why}`,
      }
    : {
        title: `Your birthday on ${b.id}`,
        line: `${When}. You will be ${b.age} there. ${why}`,
      };
}

/** What a shared picture says on the day, in the person's own voice. */
export function shareWords(b: PlanetBirthday): BirthdayWords {
  if (b.id === "billion")
    return {
      title: "Today I am a billion seconds old.",
      line: "Give or take a day. It takes about 31 years and 8 months.",
    };
  if (b.id === "Earth")
    return {
      title: `Today I turned ${b.age}.`,
      line: `That is ${b.age} ${b.age === 1 ? "lap" : "laps"} of the Sun, on Earth.`,
    };
  const world = WORLDS.find((w) => w.name === b.id)!;
  return {
    title: `Today I turned ${b.age} on ${b.id}.`,
    line: `A year there is ${world.year}.`,
  };
}

/**
 * Every age as one sentence, a line at a time: "I am 31 on Earth," then the rest. Planets someone has
 * not yet had a birthday on are left out rather than called nought.
 */
export function agesInWords(birthday: Date, now: Date): string[] {
  const home = WORLDS.find((w) => w.name === "Earth")!;
  const others = WORLDS.filter((w) => w !== home);
  const had = [home, ...others]
    .map((w) => ({ name: w.name, age: ageOn(w, birthday, now) }))
    .filter((w) => w.name === "Earth" || w.age > 0);
  return had.map(({ name, age }, i) => {
    const last = i === had.length - 1;
    const lead = i === 0 ? "I am " : last ? "and " : "";
    const end = last ? "." : i === had.length - 2 ? "" : ",";
    return `${lead}${age} on ${name}${end}`;
  });
}
