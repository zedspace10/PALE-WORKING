/**
 * The one minute journey, told about the person taking it. Everything is worked out on the phone
 * from the birthday: counted days and laps, and light leaving Earth at one light year a year.
 * Without a birthday, the journey keeps the lines in SHIFT_STAGES.
 */
import {
  formatApproximateDistance,
  getPersonalTravelMetrics,
} from "@/constants/personalInsights";
import { calendarDay } from "@/constants/planetBirthdays";
import { ordinal } from "@/constants/youFacts";

const DAYS_IN_A_LIGHT_YEAR = 365.25;

/** "11,525th". */
function ordinalWords(n: number): string {
  return ordinal(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** One line for each stop, in the order of SHIFT_STAGES. The last stop says nothing under its title. */
export function personalJourneyLines(birthday: Date, now: Date): string[] {
  const days = Math.max(0, calendarDay(now) - calendarDay(birthday));
  const travel = getPersonalTravelMetrics(birthday, now);
  const laps = travel.completedSolarOrbits;
  const km = formatApproximateDistance(travel.approximateOrbitDistanceKm);
  const lightYears = Math.round(days / DAYS_IN_A_LIGHT_YEAR);
  const light =
    lightYears < 1
      ? "less than one light year"
      : `about ${lightYears} light ${lightYears === 1 ? "year" : "years"}`;

  return [
    `This is your ${ordinalWords(days + 1)} day on Earth.`,
    laps === 0
      ? `Earth is taking you around the Sun for the first time, ${km} km so far.`
      : `Earth has taken you around the Sun ${laps === 1 ? "once" : `${laps} times`}. That is ${km} km so far.`,
    `Light that left Earth when you were born has gone ${light}. Our galaxy is about 100,000 light years across.`,
    "Our nearest galaxies. The light we see from Andromeda set out about 2.5 million years before you were born.",
    "Hundreds of billions of galaxies, perhaps more. The oldest light reaching you set out about 13.8 billion years ago.",
    "",
  ];
}
