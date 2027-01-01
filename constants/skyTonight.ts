/**
 * Where things are in tonight's sky, in words someone can point with. Everything here is worked
 * out on the phone, and a location is only used if the person has already shared one.
 */
import {
  equatorialToHorizontal,
  getMoonIllumination,
  getMoonPosition,
} from "@/constants/astronomy";
import type { Coordinates } from "@/constants/location";
import { compassWords } from "@/constants/notes";
import {
  getPlanetPosition,
  getPlanetSkyPlacement,
  isPlanetUp,
  type PlanetId,
  type SkyPlacement,
} from "@/constants/planets";
import { getSolarAltitude } from "@/constants/solar";
import { getMoonPhase } from "@/constants/starCatalog";

export interface SkyWords {
  tone: "up" | "later" | "not";
  line: string;
}

/** How high something is, in words someone can point with. */
export function heightPhrase(alt: number): string {
  if (alt < 20) return "low in the sky";
  if (alt < 40) return "part way up";
  if (alt < 60) return "half way up";
  if (alt < 80) return "high up";
  return "almost overhead";
}

/**
 * The moment to describe: now if it is already dark, otherwise 9pm tonight (or now, if that has
 * passed), so a daytime visit still answers "can I see it tonight?".
 */
export function tonightMoment(where: Coordinates, now: Date): Date {
  if (getSolarAltitude(where.lat, where.lng, now) < -6) return now;
  const nine = new Date(now);
  nine.setHours(21, 0, 0, 0);
  return nine.getTime() > now.getTime() ? nine : now;
}

function timeWords(at: Date): string {
  return at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** Where something with these coordinates is tonight, or when it rises. */
export function fixedSky(
  ra: number,
  dec: number,
  where: Coordinates,
  now: Date,
): SkyWords {
  // Too far south (or, seen from the southern hemisphere, too far north) to clear the horizon.
  if (dec < where.lat - 90 + 5 || dec > where.lat + 90 - 5) {
    return {
      tone: "not",
      line: `It never rises from where you are. It belongs to skies further ${dec < where.lat ? "south" : "north"}.`,
    };
  }
  const at = tonightMoment(where, now);
  const evening = at.getTime() !== now.getTime();
  const here = equatorialToHorizontal({ ra, dec }, where, at);
  if (here.alt > 10) {
    return {
      tone: "up",
      line: `${evening ? "Tonight around 9pm, look" : "Look"} ${compassWords(here.az)}, ${heightPhrase(here.alt)}.`,
    };
  }
  for (let minutes = 10; minutes <= 9 * 60; minutes += 10) {
    const later = new Date(at.getTime() + minutes * 60_000);
    const sky = equatorialToHorizontal({ ra, dec }, where, later);
    if (sky.alt > 10 && getSolarAltitude(where.lat, where.lng, later) < -6) {
      return {
        tone: "later",
        line: `It is below the horizon this evening and climbs into view around ${timeWords(later)}, in the ${compassWords(sky.az)}.`,
      };
    }
  }
  return {
    tone: "not",
    line: "It is below the horizon for the dark hours tonight. It comes round at a different time of year.",
  };
}

/** The Moon's phase, and where it is when the person has shared a location. */
export function moonTonight(where: Coordinates | null, now: Date): string {
  // "Waxing Gibbous" becomes "Waxing gibbous", and "Full Moon" keeps its capital M.
  const phase = getMoonPhase(now).toLowerCase().replace("moon", "Moon");
  const lit = Math.round(getMoonIllumination(now) * 100);
  const phaseLine = `A ${phase.includes("Moon") ? phase : `${phase} Moon`}, ${lit}% lit.`;
  if (!where) return phaseLine;
  const at = tonightMoment(where, now);
  const evening = at.getTime() !== now.getTime();
  const here = equatorialToHorizontal(getMoonPosition(at), where, at);
  if (here.alt > 5) {
    return `${phaseLine} ${evening ? "Tonight around 9pm, look" : "Look"} ${compassWords(here.az)}, ${heightPhrase(here.alt)}.`;
  }
  for (let minutes = 10; minutes <= 9 * 60; minutes += 10) {
    const later = new Date(at.getTime() + minutes * 60_000);
    const sky = equatorialToHorizontal(getMoonPosition(later), where, later);
    if (sky.alt > 5) {
      return `${phaseLine} It rises around ${timeWords(later)}, in the ${compassWords(sky.az)}.`;
    }
  }
  return `${phaseLine} It is not up during the dark hours tonight; look for it in the daytime sky instead.`;
}

const PLACEMENT_WORDS: Record<Exclude<SkyPlacement, "in-glare">, string> = {
  evening: "In the west after sunset.",
  late: "Rises later this evening, in the east.",
  morning: "Rises before dawn, in the east.",
  "all-night": "Up for most of the night.",
};

// Brightest first, so the easiest to find comes first.
const BRIGHT: [PlanetId, string][] = [
  ["venus", "Venus"],
  ["jupiter", "Jupiter"],
  ["saturn", "Saturn"],
  ["mars", "Mars"],
  ["mercury", "Mercury"],
];

/** The bright planets that can be seen tonight, the ones up now first. */
export function planetsTonight(
  where: Coordinates | null,
  now: Date,
): { name: string; line: string }[] {
  const dark = where ? getSolarAltitude(where.lat, where.lng, now) < -6 : false;
  const up: { name: string; line: string }[] = [];
  const later: { name: string; line: string }[] = [];
  for (const [id, name] of BRIGHT) {
    const { placement } = getPlanetSkyPlacement(id, now, where);
    if (placement === "in-glare") continue;
    if (where && dark && isPlanetUp(id, now, where)) {
      const here = equatorialToHorizontal(
        getPlanetPosition(id, now),
        where,
        now,
      );
      up.push({
        name,
        line: `Up now. Look ${compassWords(here.az)}, ${heightPhrase(here.alt)}.`,
      });
    } else later.push({ name, line: PLACEMENT_WORDS[placement] });
  }
  return [...up, ...later];
}
