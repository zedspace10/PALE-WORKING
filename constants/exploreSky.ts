/**
 * What Explore says about each place in tonight's sky, and the personal lines that tie a place to
 * the person: a note they sent there, or their age when its light left.
 *
 * Everything here is worked out on the phone. A location is only used if the person has already
 * shared one in Tonight's Sky or Notes; Explore never asks for it.
 */
import { type Location } from "@/constants/cosmicData";
import {
  equatorialToHorizontal,
  getMoonIllumination,
  getMoonPosition,
} from "@/constants/astronomy";
import type { Coordinates } from "@/constants/location";
import {
  compassWords,
  destinationOf,
  formatKm,
  kmTravelled,
  type Note,
} from "@/constants/notes";
import { getPlanetPosition, getPlanetSkyPlacement } from "@/constants/planets";
import { getSolarAltitude } from "@/constants/solar";
import { getMoonPhase } from "@/constants/starCatalog";

export type SkyTone = "up" | "later" | "not" | "everywhere";

export interface ExploreSky {
  /** A short tag for the list, or empty when there is nothing useful to say. */
  chip: string;
  tone: SkyTone;
  /** A sentence for the place page. */
  line: string;
}

const YEAR_MS = 365.25 * 86_400_000;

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
): ExploreSky {
  // Too far south (or, seen from the southern hemisphere, too far north) to clear the horizon.
  if (dec < where.lat - 90 + 5 || dec > where.lat + 90 - 5) {
    return {
      chip: "Never rises here",
      tone: "not",
      line: `It never rises from where you are. It belongs to skies further ${dec < where.lat ? "south" : "north"}.`,
    };
  }
  const at = tonightMoment(where, now);
  const evening = at.getTime() !== now.getTime();
  const here = equatorialToHorizontal({ ra, dec }, where, at);
  if (here.alt > 10) {
    return {
      chip: "Up tonight",
      tone: "up",
      line: `${evening ? "Tonight around 9pm, look" : "Look"} ${compassWords(here.az)}, ${heightPhrase(here.alt)}.`,
    };
  }
  for (let minutes = 10; minutes <= 9 * 60; minutes += 10) {
    const later = new Date(at.getTime() + minutes * 60_000);
    const sky = equatorialToHorizontal({ ra, dec }, where, later);
    if (sky.alt > 10 && getSolarAltitude(where.lat, where.lng, later) < -6) {
      return {
        chip: `Up after ${timeWords(later)}`,
        tone: "later",
        line: `It is below the horizon this evening and climbs into view around ${timeWords(later)}, in the ${compassWords(sky.az)}.`,
      };
    }
  }
  return {
    chip: "Not up tonight",
    tone: "not",
    line: "It is below the horizon for the dark hours tonight. It comes round at a different time of year.",
  };
}

function moonSky(where: Coordinates | null, now: Date): ExploreSky {
  // "Waxing Gibbous" becomes "Waxing gibbous", and "Full Moon" keeps its capital M.
  const phase = getMoonPhase(now).toLowerCase().replace("moon", "Moon");
  const lit = Math.round(getMoonIllumination(now) * 100);
  const phaseLine = `A ${phase.includes("Moon") ? phase : `${phase} Moon`}, ${lit}% lit.`;
  if (!where) {
    return {
      chip: capitalise(phase),
      tone: "later",
      line: `${phaseLine} Tonight's Sky can show you exactly where to look.`,
    };
  }
  const at = tonightMoment(where, now);
  const evening = at.getTime() !== now.getTime();
  const here = equatorialToHorizontal(getMoonPosition(at), where, at);
  if (here.alt > 5) {
    return {
      chip: "Up tonight",
      tone: "up",
      line: `${phaseLine} ${evening ? "Tonight around 9pm, look" : "Look"} ${compassWords(here.az)}, ${heightPhrase(here.alt)}.`,
    };
  }
  for (let minutes = 10; minutes <= 9 * 60; minutes += 10) {
    const later = new Date(at.getTime() + minutes * 60_000);
    const sky = equatorialToHorizontal(getMoonPosition(later), where, later);
    if (sky.alt > 5) {
      return {
        chip: `Rises ${timeWords(later)}`,
        tone: "later",
        line: `${phaseLine} It rises around ${timeWords(later)}, in the ${compassWords(sky.az)}.`,
      };
    }
  }
  return {
    chip: "Not up tonight",
    tone: "not",
    line: `${phaseLine} It is not up during the dark hours tonight; look for it in the daytime sky instead.`,
  };
}

const PLACEMENT: Record<
  ReturnType<typeof getPlanetSkyPlacement>["placement"],
  ExploreSky
> = {
  evening: {
    chip: "Evening sky",
    tone: "up",
    line: "In the evening sky. Look west after sunset for a steady point that does not twinkle.",
  },
  late: {
    chip: "Later tonight",
    tone: "later",
    line: "Rises later in the evening and is up until dawn. Look east for a steady point that does not twinkle.",
  },
  morning: {
    chip: "Before dawn",
    tone: "later",
    line: "Not up this evening. It rises before dawn, in the east, a steady point that does not twinkle.",
  },
  "all-night": {
    chip: "Up tonight",
    tone: "up",
    line: "Up for most of the night, highest around midnight in the south. A steady point that does not twinkle.",
  },
  "in-glare": {
    chip: "Near the Sun",
    tone: "not",
    line: "Too close to the Sun to see right now. It comes back into view in the weeks or months ahead.",
  },
};

export function skyFor(
  place: Location,
  where: Coordinates | null,
  now: Date,
): ExploreSky {
  const sky = place.sky;
  switch (sky.kind) {
    case "everywhere":
      return { ...place.skyWithoutLocation, tone: "everywhere" };
    case "too-faint":
      return { ...place.skyWithoutLocation, tone: "not" };
    case "moon":
      return moonSky(where, now);
    case "planet": {
      const placement = getPlanetSkyPlacement(sky.planet, now, where).placement;
      // South of the equator, a planet up all night is highest in the north.
      if (placement === "all-night" && where && where.lat < 0) {
        return {
          ...PLACEMENT["all-night"],
          line: PLACEMENT["all-night"].line.replace(
            "in the south",
            "in the north",
          ),
        };
      }
      return PLACEMENT[placement];
    }
    case "fixed":
      return where
        ? fixedSky(sky.ra, sky.dec, where, now)
        : { ...place.skyWithoutLocation, tone: "later" };
  }
}

function capitalise(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "September 2022": when light arriving now left, for places a few years away. */
export function departureWords(lightYears: number, now: Date): string {
  const left = new Date(now.getTime() - lightYears * YEAR_MS);
  return left.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

/** How long a place's light takes: worked out for tonight for a planet, which moves; fixed for the rest. */
export function lightWords(place: Location, now: Date): string {
  if (place.sky.kind !== "planet") return place.light;
  return `${Math.round(getPlanetPosition(place.sky.planet, now).lightMinutes)} minutes`;
}

/** The place's "when this light left" line, with any date filled in. */
export function lightLeftFor(place: Location, now: Date): string {
  return place.lightLeft
    .replace("{light}", lightWords(place, now))
    .replace("{when}", departureWords(place.lightYears, now))
    .replace("{voyagerDay}", voyagerDayWords(now));
}

/** Voyager 1 reaches a full light day from Earth on 18 November 2026 (NASA JPL). */
const VOYAGER_LIGHT_DAY = Date.UTC(2026, 10, 18);

export function voyagerDayWords(now: Date): string {
  return now.getTime() < VOYAGER_LIGHT_DAY
    ? "On 18 November 2026 it will reach a full light day from Earth, the first spacecraft ever to do so."
    : "On 18 November 2026 it became the first spacecraft ever to reach a full light day from Earth.";
}

/** The newest note the person sent to this place, if any. */
export function noteFor(place: Location, notes: Note[]): Note | null {
  if (!place.noteTo) return null;
  const sent = notes
    .filter((n) => n.to === place.noteTo)
    .sort((a, b) => b.sentAt - a.sentAt);
  return sent[0] ?? null;
}

/** "Your note ... has travelled 26 billion km. It arrives in 2031." */
export function noteLine(note: Note, now: number): string {
  const dest = destinationOf(note);
  const arrival = note.sentAt + dest.ly * YEAR_MS;
  // A note to a planet gets there within hours.
  if (now >= arrival) {
    return `Your note “${note.text}” reached ${dest.name.replace(/^The /, "the ")} on ${new Date(arrival).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`;
  }
  const when =
    dest.ly < 100_000
      ? `It arrives in the year ${new Date(arrival).getFullYear().toLocaleString("en-GB", { useGrouping: false })}.`
      : dest.ly < 1e6
        ? `It arrives in about ${Math.round(dest.ly).toLocaleString("en-GB")} years.`
        : `It arrives in about ${(dest.ly / 1e6).toLocaleString("en-GB", { maximumFractionDigits: 1 })} million years.`;
  return `Your note “${note.text}” has travelled ${formatKm(kmTravelled(note.sentAt, now))} so far. ${when}`;
}

/** Right ascension and declination of a place right now, when it has a spot in the sky. */
export function skyPosition(
  place: Location,
  at: Date,
): { ra: number; dec: number } | null {
  const sky = place.sky;
  if (sky.kind === "fixed") return { ra: sky.ra, dec: sky.dec };
  if (sky.kind === "moon") return getMoonPosition(at);
  if (sky.kind === "planet") {
    const p = getPlanetPosition(sky.planet, at);
    return { ra: p.ra, dec: p.dec };
  }
  return null;
}

/**
 * Whether Find it makes sense now: the place is above the horizon, the sky is dark enough to see
 * it (the Moon can be found in daylight too), and NOURI already knows where the person is.
 */
export function canFindNow(
  place: Location,
  where: Coordinates | null,
  now: Date,
): boolean {
  if (!where) return false;
  const pos = skyPosition(place, now);
  if (!pos) return false;
  const here = equatorialToHorizontal(pos, where, now);
  if (place.sky.kind === "moon") return here.alt > 5;
  return here.alt > 10 && getSolarAltitude(where.lat, where.lng, now) < -6;
}
