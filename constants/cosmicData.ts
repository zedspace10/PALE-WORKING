import {
  CONTENT_REVIEWED_AT,
  scientificMeta,
  ScientificItem,
  ScientificSourceId,
} from "@/constants/scientificContent";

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
