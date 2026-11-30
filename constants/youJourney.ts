/**
 * The moving parts of the You tab: the planets on the day you were born, the Moon that night,
 * how fast you are travelling now, and where you are in the universe. All worked out on the
 * phone from the birthday. Measurement only: nothing here says anything about the person.
 */
import {
  EPHEMERIS_MAX,
  EPHEMERIS_MIN,
  heliocentric,
} from "@/constants/ephemeris";
import { SUN_GALACTIC_KM_S } from "@/constants/youFacts";

/** Earth's average speed around the Sun, km/s (NASA Earth fact sheet: 29.78). */
export const EARTH_ORBIT_KM_S = 29.78;

export const ORRERY_PLANETS = [
  "mercury",
  "venus",
  "earth",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
] as const;
export type OrreryPlanet = (typeof ORRERY_PLANETS)[number];

/** Average distance from the Sun in au, used only to place each planet's ring. */
const ORBIT_AU: Record<OrreryPlanet, number> = {
  mercury: 0.387,
  venus: 0.723,
  earth: 1,
  mars: 1.524,
  jupiter: 5.203,
  saturn: 9.537,
  uranus: 19.19,
  neptune: 30.07,
};

/**
 * Where each ring sits, from 0 (the Sun) to 1 (Neptune). Real distances would leave the inner
 * planets in a dot at the middle, so the rings are squeezed (distance to the power 0.4). The
 * directions are real.
 */
export function ringFraction(id: OrreryPlanet): number {
  return Math.pow(ORBIT_AU[id] / ORBIT_AU.neptune, 0.4);
}

/** The direction of each planet from the Sun, in radians, at a moment (ecliptic longitude). */
export function planetDirections(timeMs: number): Record<OrreryPlanet, number> {
  const t = Math.min(EPHEMERIS_MAX, Math.max(EPHEMERIS_MIN, timeMs));
  const out = {} as Record<OrreryPlanet, number>;
  for (const id of ORRERY_PLANETS) out[id] = heliocentric(id, t)?.lon ?? 0;
  return out;
}

export interface MoonThatNight {
  /** "a waxing crescent", "full", "a waning gibbous" and so on, ready for a sentence. */
  words: string;
  /** How much of the side facing Earth was lit, 0 to 1. */
  lit: number;
  waxing: boolean;
}

const SYNODIC_MS = 29.53059 * 86_400_000;
const REF_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);

/** The Moon on the evening of a date (9pm local), from the average length of a lunar month. */
export function moonThatNight(date: Date): MoonThatNight {
  const evening = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    21,
  ).getTime();
  const age =
    (((evening - REF_NEW_MOON) % SYNODIC_MS) + SYNODIC_MS) % SYNODIC_MS;
  const cycle = age / SYNODIC_MS;
  const lit = (1 - Math.cos(cycle * Math.PI * 2)) / 2;
  const waxing = cycle < 0.5;
  const slice = Math.round(cycle * 8) % 8;
  if (slice === 4 && lit < 0.99)
    return { words: waxing ? "nearly full" : "just past full", lit, waxing };
  const words = [
    "new, so it could not be seen",
    "a waxing crescent",
    "at first quarter, half lit",
    "a waxing gibbous",
    "full",
    "a waning gibbous",
    "at last quarter, half lit",
    "a waning crescent",
  ][slice];
  return { words, lit, waxing };
}

/** Whole kilometres, written the way a person would: "12,345". */
export function groupedKm(km: number): string {
  return Math.round(km)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** How far you have been carried in a number of seconds, around the Sun and around the galaxy. */
export function carriedIn(seconds: number) {
  return {
    aroundSunKm: seconds * EARTH_ORBIT_KM_S,
    aroundGalaxyKm: seconds * SUN_GALACTIC_KM_S,
  };
}

export interface AddressLine {
  place: string;
  note: string;
}

/**
 * Where you are, from Earth outwards. Sources: NASA (Solar System, Milky Way: about 100,000
 * light years across, Sun about 26,000 light years from the centre, in the Orion Arm), NASA and
 * ESA (Andromeda about 2.5 million light years away), Tully et al. 2014, Nature (Laniakea: about
 * 520 million light years across, about 100,000 galaxies), NASA (observable universe about 93
 * billion light years across).
 */
export const COSMIC_ADDRESS: AddressLine[] = [
  { place: "Earth", note: "The third planet from the Sun" },
  { place: "The Solar System", note: "One star and eight planets" },
  {
    place: "The Orion Arm",
    note: "About 26,000 light years from the middle of the galaxy",
  },
  {
    place: "The Milky Way",
    note: "About 100,000 light years across, with hundreds of billions of stars",
  },
  {
    place: "The Local Group",
    note: "Dozens of galaxies, the biggest Andromeda, 2.5 million light years away",
  },
  {
    place: "Laniakea",
    note: "About 100,000 galaxies, 520 million light years across",
  },
  {
    place: "The observable universe",
    note: "About 93 billion light years across",
  },
];

/** Smooth start and finish for the replay of a lifetime. */
export function easeInOut(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** How long the replay takes: longer for longer lives, never rushed and never slow. */
export function replaySeconds(years: number): number {
  return Math.min(9, Math.max(4, 3 + years * 0.12));
}
