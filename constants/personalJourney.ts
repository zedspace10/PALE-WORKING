/**
 * The one minute journey, told about the person taking it. Everything is worked out on the phone
 * from the birthday: counted days and laps, and light leaving Earth at one light year a year.
 * Without a birthday, the journey keeps the lines in SHIFT_STAGES.
 */
import { calendarDay } from "@/constants/planetBirthdays";
import { currentLap, ordinal } from "@/constants/youFacts";

const DAYS_IN_A_LIGHT_YEAR = 365.25;

/** "11,525th". */
function ordinalWords(n: number): string {
  return ordinal(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * One line for each stop, in the order of SHIFT_STAGES, following one thing all the way out: the
 * light that left Earth on the day they were born. The last stop says nothing under its title.
 */
export function personalJourneyLines(birthday: Date, now: Date): string[] {
  const days = Math.max(0, calendarDay(now) - calendarDay(birthday));
  const lightYears = Math.round(days / DAYS_IN_A_LIGHT_YEAR);
  const light =
    lightYears < 1
      ? "less than one light year"
      : `about ${lightYears} light ${lightYears === 1 ? "year" : "years"}`;

  return [
    `This is your ${ordinalWords(days + 1)} day on Earth, and your ${ordinal(currentLap(birthday, now).number)} trip around the Sun.`,
    // Neptune is never more than about 4.3 light hours from Earth.
    "The day you were born, light left Earth. In under five hours it was past the farthest planet.",
    `It is still travelling. By now it is ${light} away, and our galaxy is about 100,000 light years across.`,
    "Light comes the other way too. What we see of Andromeda set out about 2.5 million years before you were born.",
    "Now everything we can see: hundreds of billions of galaxies, perhaps more. The oldest light here set out about 13.8 billion years ago.",
    "",
  ];
}
