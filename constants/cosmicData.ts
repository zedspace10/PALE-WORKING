import {
  CONTENT_REVIEWED_AT,
  scientificMeta,
  ScientificItem,
  ScientificSourceId,
} from "@/constants/scientificContent";
import type { ExploreArtworkKey } from "@/constants/exploreArtwork";

/** Where a place sits in the sky, so Explore can say whether it is up tonight. */
export type ExploreSkyTarget =
  | { kind: "moon" }
  | { kind: "planet"; planet: "mars" | "saturn" }
  | { kind: "fixed"; ra: number; dec: number }
  | { kind: "too-faint" }
  | { kind: "everywhere" };

interface LocationBase {
  id: string;
  name: string;
  /** A few words on what it is, shown above the name. */
  subtitle: string;
  distance: string;
  /** How long its light takes to reach us, as words: "1.3 seconds", "26,000 years". */
  light: string;
  /** Light travel time in years, for the personal lines. */
  lightYears: number;
  /** How much further it is than the place before, or empty for the first. */
  jump: string;
  /** When the light we see left, matched to what was happening on Earth. "{when}" is filled in with the season and year it set off. */
  lightLeft: string;
  sky: ExploreSkyTarget;
  /** What to say about it in the sky when Nouri does not know where the person is. */
  skyWithoutLocation: { chip: string; line: string };
  /** The Notes destination with the same id, when there is one. */
  noteTo?: string;
  artworkKey: ExploreArtworkKey;
}

export interface Location extends LocationBase, ScientificItem {}

interface CosmicEventBase {
  year: number;
  title: string;
  description: string;
}

export interface CosmicEvent extends CosmicEventBase, ScientificItem {
  date: string;
}

interface ShiftStageBase {
  title: string;
  subtitle: string;
}

export interface ShiftStage extends ShiftStageBase, ScientificItem {}

const SHIFT_STAGES_BASE: ShiftStageBase[] = [
  {
    title: "You are here.",
    subtitle: "Earth, a small rocky world going round an ordinary star.",
  },
  {
    title: "The Solar System.",
    subtitle:
      "Eight planets and the Sun. Everyone you have ever met lives on the third one.",
  },
  {
    title: "The Milky Way.",
    subtitle:
      "Our Sun is one of a few hundred billion stars, about halfway out from the centre, in a small spiral arm.",
  },
  {
    title: "The Local Group.",
    subtitle:
      "More than 80 galaxies held together by gravity. The Milky Way and Andromeda are the two biggest.",
  },
  {
    title: "Everything we can see.",
    subtitle:
      "Hundreds of billions of galaxies, perhaps more, out to about 46 billion light years in every direction.",
  },
  {
    title: "Somewhere in all of this is you.",
    subtitle: "",
  },
];

// In order outwards from Earth, so scrolling the list is a journey. Each jump is how much further
// light has to travel than for the place before.
const LOCATIONS_BASE: LocationBase[] = [
  {
    id: "moon",
    name: "The Moon",
    subtitle: "Our companion",
    distance: "384,400 km away",
    light: "1.3 seconds",
    lightYears: 1.28 / 31_557_600,
    jump: "",
    lightLeft:
      "Its light left 1.3 seconds ago. The Moon you see is always a little over a second in the past.",
    sky: { kind: "moon" },
    skyWithoutLocation: {
      chip: "",
      line: "Tonight's Sky can show you exactly where to look.",
    },
    artworkKey: "moon",
  },
  {
    id: "mars",
    name: "Mars",
    subtitle: "The red world",
    distance: "225 million km away on average",
    light: "about 12 minutes",
    lightYears: 750 / 31_557_600,
    jump: "About 600 times further",
    lightLeft:
      "Its light left about {light} ago. Close enough that what you see is, in effect, now.",
    sky: { kind: "planet", planet: "mars" },
    skyWithoutLocation: { chip: "", line: "" },
    noteTo: "mars",
    artworkKey: "mars",
  },
  {
    id: "saturn",
    name: "Saturn",
    subtitle: "The ringed giant",
    distance: "1.4 billion km away",
    light: "about 80 minutes",
    lightYears: 4_770 / 31_557_600,
    jump: "About 6 times further",
    lightLeft:
      "Its light left about {light} ago. The Saturn you see tonight is the Saturn of earlier this evening.",
    sky: { kind: "planet", planet: "saturn" },
    skyWithoutLocation: { chip: "", line: "" },
    noteTo: "saturn",
    artworkKey: "saturn",
  },
  {
    id: "voyager",
    name: "Voyager 1",
    subtitle: "The farthest thing we have made",
    distance: "About 26 billion km away",
    light: "about a day",
    lightYears: 1 / 365.25,
    jump: "About 18 times further",
    lightLeft:
      "Its radio signals take about a day to reach us, and every message we send takes a day to reach it. {voyagerDay}",
    sky: { kind: "too-faint" },
    skyWithoutLocation: {
      chip: "Too faint to see",
      line: "Far too faint to see. It is heading out towards the constellation Ophiuchus.",
    },
    artworkKey: "voyager-1",
  },
  {
    id: "proxima",
    name: "Proxima Centauri",
    subtitle: "The nearest star",
    distance: "4.24 light years away, about 40 trillion km",
    light: "4 years 3 months",
    lightYears: 4.24,
    jump: "About 1,500 times further",
    lightLeft: "The light reaching Earth tonight left in {when}.",
    sky: { kind: "fixed", ra: 217.43, dec: -62.68 },
    skyWithoutLocation: {
      chip: "Not seen from Britain",
      line: "It never rises from Britain. It sits in the southern sky, close to Alpha Centauri, and is too faint to see without a telescope.",
    },
    noteTo: "proxima",
    artworkKey: "proxima-centauri",
  },
  {
    id: "orion",
    name: "The Orion Nebula",
    subtitle: "Where stars are being born",
    distance: "1,344 light years away",
    light: "1,344 years",
    lightYears: 1344,
    jump: "About 300 times further",
    lightLeft:
      "Its light left in the 7th century, when Anglo Saxon kingdoms ruled England.",
    sky: { kind: "fixed", ra: 83.82, dec: -5.39 },
    skyWithoutLocation: {
      chip: "Winter evenings",
      line: "From Britain it is best on winter evenings: a small misty patch below Orion's belt.",
    },
    noteTo: "orion",
    artworkKey: "orion-nebula",
  },
  {
    id: "galactic-center",
    name: "The Galactic Centre",
    subtitle: "The heart of the Milky Way",
    distance: "26,000 light years away",
    light: "26,000 years",
    lightYears: 26_000,
    jump: "About 20 times further",
    lightLeft:
      "Its light left 26,000 years ago, near the coldest part of the last ice age, when people in Europe were already painting caves.",
    sky: { kind: "fixed", ra: 266.42, dec: -29.01 },
    skyWithoutLocation: {
      chip: "Summer evenings",
      line: "From Britain it hangs low in the south on summer evenings, hidden behind dust.",
    },
    noteTo: "centre",
    artworkKey: "galactic-center",
  },
  {
    id: "andromeda",
    name: "The Andromeda Galaxy",
    subtitle: "Our nearest major galactic neighbour",
    distance: "2.5 million light years away",
    light: "2.5 million years",
    lightYears: 2_500_000,
    jump: "About 100 times further",
    lightLeft:
      "Its light left 2.5 million years ago, when early humans were making some of the first stone tools.",
    sky: { kind: "fixed", ra: 10.68, dec: 41.27 },
    skyWithoutLocation: {
      chip: "Autumn evenings",
      line: "From Britain it is high on autumn evenings. From somewhere dark it is a faint smudge.",
    },
    noteTo: "andromeda",
    artworkKey: "andromeda",
  },
  {
    id: "edge",
    name: "The edge of what we can see",
    subtitle: "The observable universe",
    distance: "46 billion light years away",
    light: "13.8 billion years",
    lightYears: 13.8e9,
    jump: "About 18,000 times further",
    lightLeft:
      "The oldest light left 13.8 billion years ago, nine billion years before the Earth formed.",
    sky: { kind: "everywhere" },
    skyWithoutLocation: {
      chip: "Everywhere",
      line: "Everywhere. In every direction you look, this is as far as light has had time to come.",
    },
    artworkKey: "observable-edge",
  },
];

export const SHIFT_STAGES: ShiftStage[] = SHIFT_STAGES_BASE.map(
  (stage, index) => ({
    ...stage,
    id: `shift-stage-${index + 1}`,
    science: scientificMeta({
      classification:
        index === SHIFT_STAGES_BASE.length - 1 ? "poetic" : "estimate",
      reviewedAt: CONTENT_REVIEWED_AT,
      sourceIds: ["nasaUniverseOverview"],
      precisionNote:
        "The sphere animation is an illustrative perspective device; distances and sizes are not on one physical scale.",
    }),
  }),
);

const LOCATION_SOURCES: Record<
  string,
  readonly [ScientificSourceId, ...ScientificSourceId[]]
> = {
  moon: ["nasaMoonPhases", "nasaMoonFormation"],
  mars: ["nasaSolarSystem"],
  saturn: ["nasaSolarSystem"],
  voyager: ["nasaVoyager"],
  proxima: ["nasaProxima"],
  orion: ["nasaNebulae"],
  "galactic-center": ["nasaMilkyWay", "nasaBlackHoles"],
  andromeda: ["nasaAndromeda"],
  edge: ["nasaUniverseOverview"],
};

export const LOCATIONS: Location[] = LOCATIONS_BASE.map((location) => ({
  ...location,
  science: scientificMeta({
    classification:
      location.id === "andromeda" ? "model-dependent" : "estimate",
    reviewedAt: CONTENT_REVIEWED_AT,
    sourceIds: LOCATION_SOURCES[location.id],
    precisionNote:
      "Distances and sizes are rounded; the reflection is interpretive prose.",
  }),
}));

const COSMIC_EVENTS_BASE: CosmicEventBase[] = [
  {
    year: 1957,
    title: "First satellite in orbit",
    description:
      "Sputnik 1, a metal ball about the size of a beach ball, beeped from orbit for three weeks.",
  },
  {
    year: 1961,
    title: "First person in space",
    description: "Yuri Gagarin went once around the Earth, in 108 minutes.",
  },
  {
    year: 1969,
    title: "First steps on the Moon",
    description:
      "Neil Armstrong and Buzz Aldrin walked on the Moon while Michael Collins circled above them.",
  },
  {
    year: 1977,
    title: "Voyager 1 sets off",
    description:
      "It has been travelling ever since, and is now the most distant thing people have made.",
  },
  {
    year: 1990,
    title: "Hubble goes up",
    description:
      "Its measurements helped work out how fast the universe is expanding.",
  },
  {
    year: 1995,
    title: "A planet around another Sun",
    description:
      "Michel Mayor and Didier Queloz found 51 Pegasi b, the first planet known to circle a star like ours.",
  },
  {
    year: 2004,
    title: "Two rovers land on Mars",
    description:
      "Spirit and Opportunity found signs that water once soaked the ground. Opportunity kept going for 14 years.",
  },
  {
    year: 2015,
    title: "Ripples in space itself",
    description:
      "Detectors picked up gravitational waves for the first time, from two black holes that merged 1.3 billion years ago.",
  },
  {
    year: 2019,
    title: "A picture of a black hole",
    description:
      "The shadow of the black hole at the heart of the galaxy M87, 55 million light years away.",
  },
  {
    year: 2021,
    title: "Webb launches",
    description:
      "It went up on Christmas Day, and now sees light from some of the first galaxies.",
  },
  {
    year: 2022,
    title: "Air on another world",
    description:
      "Webb found carbon dioxide around WASP-39 b, a hot giant planet about 700 light years away.",
  },
  {
    year: 2026,
    title: "Voyager 1 is a light day away",
    description: "A radio message to it now takes a whole day to arrive.",
  },
];

const COSMIC_EVENT_DATES: Record<number, string> = {
  1957: "1957-10-04",
  1961: "1961-04-12",
  1969: "1969-07-20",
  1977: "1977-09-05",
  1990: "1990-04-24",
  1995: "1995-10-06",
  2004: "2004-01-04",
  2015: "2015-09-14",
  2019: "2019-04-10",
  2021: "2021-12-25",
  2022: "2022-08-25",
  2026: "2026-11-18",
};

const COSMIC_EVENT_SOURCE_BY_YEAR: Record<
  number,
  readonly [ScientificSourceId, ...ScientificSourceId[]]
> = {
  1957: ["nasaHistory"],
  1961: ["nasaHistory"],
  1969: ["nasaHistory"],
  1977: ["nasaVoyager"],
  1990: ["nasaHistory"],
  1995: ["nasaExoplanets"],
  2004: ["nasaHistory"],
  2015: ["ligoFirstDetection"],
  2019: ["ehtFirstImage"],
  2021: ["nasaWebb"],
  2022: ["nasaWebbCarbonDioxide"],
  2026: ["nasaVoyager"],
};

export const COSMIC_EVENTS: CosmicEvent[] = COSMIC_EVENTS_BASE.map((event) => ({
  ...event,
  id: event.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, ""),
  date: COSMIC_EVENT_DATES[event.year],
  science:
    event.year === 1977
      ? scientificMeta({
          classification: "dynamic",
          reviewedAt: CONTENT_REVIEWED_AT,
          reviewBy: "2027-09-16",
          sourceIds: ["nasaVoyager"],
        })
      : scientificMeta({
          classification: "fact",
          reviewedAt: CONTENT_REVIEWED_AT,
          sourceIds: COSMIC_EVENT_SOURCE_BY_YEAR[event.year],
        }),
}));
