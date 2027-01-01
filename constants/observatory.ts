import {
  CONTENT_REVIEWED_AT,
  scientificMeta,
  ScientificItem,
  ScientificSourceId,
} from "@/constants/scientificContent";

type ObservatoryEntryBase = {
  id: string;
  location: string;
  locationDetail: string;
  distance: string;
  reflection: string;
};

export type ObservatoryEntry = ObservatoryEntryBase & ScientificItem;

const FIRST_ENTRIES: ObservatoryEntryBase[] = [
  {
    id: "andromeda",
    location: "Andromeda Galaxy",
    locationDetail: "The nearest big galaxy to ours",
    distance: "2.5 million light years",
    reflection:
      "The light reaching your eyes from Andromeda tonight set off 2.5 million years ago, before there were any modern humans to see it.",
  },
  {
    id: "voyager",
    location: "Voyager 1",
    locationDetail: "The farthest thing people have made",
    distance: "About 26 billion kilometres from Earth",
    reflection:
      "About the weight of a small car, launched in 1977. It has left the bubble of the Sun's wind, but has not yet reached the Oort Cloud, the distant edge of the Solar System. On 18 November 2026 it became a full light day away. It carries a golden record of sounds and pictures from Earth.",
  },
  {
    id: "pillars",
    location: "Pillars of Creation",
    locationDetail: "Eagle Nebula, where stars are forming",
    distance: "About 6,500 light years",
    reflection:
      "Columns of gas and dust light years tall, with new stars forming inside them. The light in every picture of them left about 6,500 years ago.",
  },
  {
    id: "sagittarius-a",
    location: "Sagittarius A*",
    locationDetail: "The black hole at the centre of the Milky Way",
    distance: "26,000 light years",
    reflection:
      "A black hole about four million times the mass of the Sun. One star close to it goes all the way round in about four years. The Sun is far too far out to feel it much: it circles the whole galaxy instead, once every 230 million years or so.",
  },
  {
    id: "proxima",
    location: "Proxima Centauri",
    locationDetail: "The nearest star beyond the Sun",
    distance: "4.24 light years",
    reflection:
      "Its light takes 4.24 years to reach us. At Voyager 1's speed, getting there would take about 75,000 years.",
  },
  {
    id: "pale-blue-dot",
    location: "Earth, seen from 6 billion kilometres",
    locationDetail: "The Pale Blue Dot",
    distance: "6 billion kilometres from the Sun",
    reflection:
      "In 1990, as Voyager 1 headed out of the Solar System, Carl Sagan persuaded NASA to turn its camera back towards home. Earth came out smaller than a single pixel, sitting in a ray of scattered sunlight.",
  },
  {
    id: "betelgeuse",
    location: "Betelgeuse",
    locationDetail: "The red giant at Orion's shoulder",
    distance: "About 550 to 700 light years",
    reflection:
      "Put Betelgeuse where the Sun is and its surface would reach past Mars, maybe towards Jupiter. Its exact size and distance are hard to pin down. In 2025, astronomers found a small star circling close to it. It is called Siwarha, Arabic for her bracelet.",
  },
  {
    id: "bootes-void",
    location: "The Boötes Void",
    locationDetail: "A huge, nearly empty stretch of space",
    distance: "700 million light years",
    reflection:
      "About 330 million light years across, with far fewer galaxies than it should have. Not quite empty: a few dozen have been found inside it.",
  },
  {
    id: "cosmic-background",
    location: "The Cosmic Microwave Background",
    locationDetail: "Light from 380,000 years after the Big Bang",
    distance: "About 46 billion light years",
    reflection:
      "The oldest light there is. It was released when the universe was 380,000 years old, and it still reaches us from every direction, as a faint glow of microwaves.",
  },
  {
    id: "orion-nebula",
    location: "The Orion Nebula",
    locationDetail: "A star nursery you can see without a telescope",
    distance: "1,344 light years",
    reflection:
      "Hundreds of new stars are forming here. On a clear night it shows as a soft smudge just below Orion's Belt.",
  },
  {
    id: "titan",
    location: "Titan",
    locationDetail: "Saturn's moon, with lakes and weather",
    distance: "About 1.4 billion kilometres",
    reflection:
      "Titan has clouds, rain, rivers and lakes, but they are made of methane and ethane. Under its icy crust there may be an ocean of liquid water, or thick layers of slush. Scientists are still debating which.",
  },
  {
    id: "olympus-mons",
    location: "Olympus Mons",
    locationDetail: "The tallest volcano known in the Solar System",
    distance: "On Mars, between 55 and 401 million kilometres from Earth",
    reflection:
      "It stands about 22 km high, two and a half times the height of Everest. Its base is about 600 km wide, roughly the area of the British Isles.",
  },
  {
    id: "kepler-442b",
    location: "Kepler-442b",
    locationDetail: "A planet a little bigger than Earth",
    distance: "1,200 light years",
    reflection:
      "About a third wider than Earth, circling an orange star at a distance where water could be liquid. Nobody yet knows what it is made of, or whether it has any air.",
  },
  {
    id: "europa",
    location: "Europa",
    locationDetail: "Jupiter's moon, with an ocean under the ice",
    distance: "Between 590 and 970 million kilometres from Earth",
    reflection:
      "Under its icy shell there is very likely a salty ocean, holding more water than all of Earth's seas. Jupiter's pull flexes the moon and keeps it warm inside. No sign of life has been found there.",
  },
  {
    id: "messier-87",
    location: "Messier 87",
    locationDetail: "The galaxy whose black hole was first photographed",
    distance: "55 million light years",
    reflection:
      "In 2017, radio telescopes across the world looked at this galaxy together, as if they were one telescope the size of Earth. The picture came out in 2019: the dark shadow of its central black hole, ringed by glowing gas.",
  },
  {
    id: "barnards-star",
    location: "Barnard's Star",
    locationDetail: "The fastest moving star in our sky",
    distance: "5.96 light years",
    reflection:
      "No star moves across our sky faster. Its position shifts by about half the width of the Moon in a lifetime. It is too faint to see without a telescope.",
  },
  {
    id: "whirlpool-galaxy",
    location: "The Whirlpool Galaxy",
    locationDetail: "M51, two galaxies pulling at each other",
    distance: "31 million light years",
    reflection:
      "The Whirlpool and its small companion are tugging on each other's stars and gas, and may one day merge. Even then, the stars themselves would almost never collide: there is that much space between them.",
  },
  {
    id: "vega",
    location: "Vega",
    locationDetail: "The bright star in Lyra, once our North Star",
    distance: "25 light years",
    reflection:
      "Earth's axis slowly wobbles, once every 26,000 years. Vega was near the North Pole of the sky about 14,000 years ago, and will be again in about 12,000 years.",
  },
  {
    id: "lagoon-nebula",
    location: "The Lagoon Nebula",
    locationDetail: "A glowing cloud where stars are forming",
    distance: "4,100 light years",
    reflection:
      "It glows pink because light from the young stars inside it makes the hydrogen gas shine.",
  },
  {
    id: "hercules-corona-borealis",
    location: "Hercules-Corona Borealis Great Wall",
    locationDetail: "A proposed giant structure, still disputed",
    distance: "10 billion light years",
    reflection:
      "A cluster of gamma ray bursts in one part of the sky has been read as a structure billions of light years long. Astronomers still disagree about whether it is one real object.",
  },
  {
    id: "tau-ceti",
    location: "Tau Ceti",
    locationDetail: "A nearby star much like the Sun",
    distance: "11.9 light years",
    reflection:
      "A quiet star similar to ours, 11.9 light years away. Several possible planets have been reported around it, but they are hard to confirm. No sign of life has been found.",
  },
  {
    id: "great-red-spot",
    location: "The Great Red Spot",
    locationDetail: "A storm on Jupiter wider than Earth",
    distance: "Between 590 and 970 million kilometres from Earth",
    reflection:
      "A storm wider than our whole planet. People have been watching it since at least 1831. It has been slowly shrinking for decades.",
  },
  {
    id: "carina-nebula",
    location: "The Carina Nebula",
    locationDetail: "Home to some of the biggest stars known",
    distance: "7,500 light years",
    reflection:
      "Some of the most massive stars known live here, including Eta Carinae. In the 1840s it flared up to become one of the brightest stars in the sky, then faded again.",
  },
  {
    id: "perseus-cluster",
    location: "The Perseus Galaxy Cluster",
    locationDetail: "A cluster of galaxies with a sound in its gas",
    distance: "250 million light years",
    reflection:
      "Telescopes that see in X rays found ripples in the cluster's hot gas, pushed out by its central black hole. As a note, they would be a B flat about 57 octaves below middle C.",
  },
  {
    id: "pleiades",
    location: "The Pleiades",
    locationDetail: "The Seven Sisters, a young cluster in Taurus",
    distance: "444 light years",
    reflection:
      "A family of stars born together about 100 million years ago, long after the first dinosaurs. People all over the world have told stories about them. In Japan they are called Subaru.",
  },
  {
    id: "galactic-center",
    location: "The centre of the Milky Way",
    locationDetail: "The heart of our galaxy, hidden by dust",
    distance: "26,000 light years",
    reflection:
      "Dust hides the centre of our galaxy from ordinary telescopes, but infrared and radio light get through. Stars there race round the central black hole in years.",
  },
  {
    id: "cosmic-web",
    location: "The Cosmic Web",
    locationDetail: "The shape of the universe on the largest scales",
    distance: "Spanning the observable universe",
    reflection:
      "Galaxies are not spread out evenly. They gather along long threads and sheets, with huge empty spaces in between.",
  },
  {
    id: "eridanus-void",
    location: "The Eridanus Supervoid",
    locationDetail: "A huge region with few galaxies",
    distance: "About 2 billion light years",
    reflection:
      "This region lies in the same direction as a cold patch in the oldest light. Astronomers confirmed it in 2021, but it seems to explain only a small part of the cold patch. The rest is still a puzzle.",
  },
  {
    id: "edge-observable",
    location: "The edge of the observable universe",
    locationDetail: "As far as we can see",
    distance: "About 46 billion light years",
    reflection:
      "The oldest light reaching us set off about 13.8 billion years ago. Space has stretched while it travelled, so where it came from is now about 46 billion light years away. This is the edge of what we can see, not the edge of the universe.",
  },
  {
    id: "alpha-centauri",
    location: "Alpha Centauri",
    locationDetail: "Our nearest neighbours, three stars",
    distance: "4.37 light years",
    reflection:
      "Three stars: Alpha Centauri A and B circle each other, and little Proxima, slightly closer to us, circles them both from far out. From there, our Sun would look like an ordinary star in Cassiopeia.",
  },
];

/** Added in December 2026, each checked against the source named for it below. */
const SECOND_ENTRIES: ObservatoryEntryBase[] = [
  {
    id: "enceladus",
    location: "Enceladus",
    locationDetail: "Saturn's small, bright white moon",
    distance: "About 1.4 billion kilometres",
    reflection:
      "Only about 500 km across. Cracks near its south pole spray water into space from a salty ocean under the ice. Some falls back as snow, which helps keep Enceladus so white, and some escapes to form one of Saturn's rings.",
  },
  {
    id: "horsehead-nebula",
    location: "The Horsehead Nebula",
    locationDetail: "A dark cloud in Orion",
    distance: "About 1,300 to 1,500 light years",
    reflection:
      "A cloud of dark dust, shaped by chance like a horse's head against glowing gas. The Scottish astronomer Williamina Fleming discovered it in 1888.",
  },
  {
    id: "venus",
    location: "Venus",
    locationDetail: "The planet where a day is longer than a year",
    distance: "Between 38 and 261 million kilometres from Earth",
    reflection:
      "Venus takes 243 Earth days to turn once, and only 225 to go round the Sun. It also spins backwards, so the Sun rises in the west.",
  },
  {
    id: "trappist-1",
    location: "TRAPPIST-1",
    locationDetail: "A small red star with seven planets",
    distance: "About 41 light years",
    reflection:
      "A small, dim star with seven rocky planets, all about the size of Earth. The Webb telescope is looking to see whether any of them has air.",
  },
  {
    id: "io",
    location: "Io",
    locationDetail: "Jupiter's moon of volcanoes",
    distance: "Between 590 and 970 million kilometres from Earth",
    reflection:
      "The most volcanic world in the Solar System, with more than 400 active volcanoes. Some throw fountains of lava dozens of kilometres high.",
  },
  {
    id: "m13-hercules",
    location: "The Hercules Cluster",
    locationDetail: "M13, a ball of several hundred thousand stars",
    distance: "About 25,000 light years",
    reflection:
      "In 1974 the Arecibo radio telescope sent a message towards this cluster. It has travelled just over 50 light years so far, with nearly 25,000 to go.",
  },
  {
    id: "halleys-comet",
    location: "Halley's Comet",
    locationDetail: "The comet that comes back",
    distance: "Far out in the Solar System, beyond Neptune",
    reflection:
      "It comes round about every 76 years. People watched it in 1066, and it is stitched into the Bayeux Tapestry. It was last here in 1986 and is due back in 2061.",
  },
  {
    id: "sombrero-galaxy",
    location: "The Sombrero Galaxy",
    locationDetail: "M104, a galaxy seen almost edge on",
    distance: "About 30 million light years",
    reflection:
      "A bright, round middle with a dark rim of dust, like a wide brimmed hat. It has nearly 2,000 globular clusters, about ten times as many as our own galaxy.",
  },
  {
    id: "webb",
    location: "The Webb telescope",
    locationDetail: "Our eye on the early universe",
    distance: "About 1.5 million kilometres",
    reflection:
      "Webb is about four times as far away as the Moon. It hides from the Sun behind a shield the size of a tennis court. Its mirror is 6.5 metres wide, made of 18 pieces coated in gold.",
  },
  {
    id: "neptune",
    location: "Neptune",
    locationDetail: "The planet found by mathematics",
    distance: "About 4.5 billion kilometres from the Sun",
    reflection:
      "In 1846 its position was worked out on paper. The Berlin Observatory turned a telescope to the spot and found it that same night. One year there is 165 of ours, so it only finished its first lap since then in 2011.",
  },
  {
    id: "hyades",
    location: "The Hyades",
    locationDetail: "The nearest star cluster to the Sun",
    distance: "About 150 light years",
    reflection:
      "A V shape of stars in Taurus. Bright orange Aldebaran looks as if it belongs to the cluster, but it is less than half as far away, at 65 light years.",
  },
  {
    id: "ganymede",
    location: "Ganymede",
    locationDetail: "The largest moon in the Solar System",
    distance: "Between 590 and 970 million kilometres from Earth",
    reflection:
      "About 5,260 km wide, bigger than the planet Mercury. It is the only moon known to have its own magnetic field, and lights glow around its poles, like the northern lights here.",
  },
  {
    id: "triangulum-galaxy",
    location: "The Triangulum Galaxy",
    locationDetail: "M33, the third biggest galaxy near us",
    distance: "About 3 million light years",
    reflection:
      "Only Andromeda and the Milky Way are bigger in our group of galaxies. Triangulum is about half the size of ours, and makes new stars at a much faster rate than Andromeda for its size.",
  },
  {
    id: "mercury",
    location: "Mercury",
    locationDetail: "The smallest planet",
    distance: "Between 77 and 222 million kilometres from Earth",
    reflection:
      "A year on Mercury lasts 88 Earth days. But it turns so slowly that the Sun rises only once every 176 Earth days, which is once every two of its years.",
  },
  {
    id: "51-pegasi-b",
    location: "51 Pegasi b",
    locationDetail: "The first planet found around a star like the Sun",
    distance: "About 50 light years",
    reflection:
      "It was found in 1995. It is a giant, about half the mass of Jupiter, yet it is so close to its star that its year lasts only four days.",
  },
  {
    id: "bennu",
    location: "Bennu",
    locationDetail: "An asteroid we have samples of",
    distance: "On an orbit close to Earth's",
    reflection:
      "In 2023 a capsule brought 121.6 grams of Bennu back to Earth. In the dust were at least 14 of the 20 amino acids that life here uses to build proteins. It is not a sign of life, but it is some of what life is made from.",
  },
  {
    id: "large-magellanic-cloud",
    location: "The Large Magellanic Cloud",
    locationDetail: "A small galaxy that orbits ours",
    distance: "About 160,000 light years",
    reflection:
      "From the southern hemisphere you can see it without a telescope: a soft, pale patch that looks like a piece of the Milky Way come loose.",
  },
  {
    id: "pluto",
    location: "Pluto",
    locationDetail: "A small world with a heart",
    distance: "About 5.9 billion kilometres from the Sun, on average",
    reflection:
      "In 2015 the New Horizons spacecraft flew past and found a pale heart on Pluto, much of it a plain of nitrogen ice. The name Pluto was suggested by an 11 year old girl.",
  },
  {
    id: "beehive-cluster",
    location: "The Beehive Cluster",
    locationDetail: "M44, a swarm of stars in Cancer",
    distance: "About 600 light years",
    reflection:
      "To the eye it is a misty patch. When Galileo pointed his telescope at it, he counted about 40 stars. There are around 1,000.",
  },
  {
    id: "valles-marineris",
    location: "Valles Marineris",
    locationDetail: "The great canyon of Mars",
    distance: "On Mars, between 55 and 401 million kilometres from Earth",
    reflection:
      "It is about 4,000 km long and up to 7 km deep, and it stretches a fifth of the way round the planet. The Grand Canyon is about 450 km long.",
  },
  {
    id: "parker-solar-probe",
    location: "Parker Solar Probe",
    locationDetail: "The fastest thing people have made",
    distance: "On a looping path close to the Sun",
    reflection:
      "On 24 December 2024 it flew 6.1 million km above the Sun's surface, closer than any spacecraft before it, at 692,000 km an hour.",
  },
  {
    id: "uranus",
    location: "Uranus",
    locationDetail: "The planet on its side",
    distance: "About 2.9 billion kilometres from the Sun",
    reflection:
      "Uranus is tipped over by nearly 98 degrees, perhaps by a huge collision long ago. It takes 84 years to go round the Sun, so each season lasts about 21 years.",
  },
  {
    id: "omega-centauri",
    location: "Omega Centauri",
    locationDetail: "The biggest star cluster in our galaxy",
    distance: "About 17,000 light years",
    reflection:
      "Around 10 million stars in one ball. It may be the heart of a small galaxy that the Milky Way pulled apart long ago.",
  },
  {
    id: "phobos",
    location: "Phobos",
    locationDetail: "The larger of Mars's two small moons",
    distance: "At Mars, between 55 and 401 million kilometres from Earth",
    reflection:
      "Phobos goes round Mars three times a day, faster than Mars turns. Seen from the ground, it would rise in the west and set in the east.",
  },
  {
    id: "polaris",
    location: "Polaris",
    locationDetail: "The North Star",
    distance: "About 430 light years",
    reflection:
      "The star that stays almost still while the others turn around it. What looks like one star is really three. Hubble was the first telescope to see the closest companion.",
  },
  {
    id: "oumuamua",
    location: "Oumuamua",
    locationDetail: "The first visitor from another star",
    distance: "On its way out of the Solar System",
    reflection:
      "In October 2017 astronomers saw something that had come from beyond the Solar System, for the first time ever. It was already on its way out. Its name is Hawaiian, for scout.",
  },
  {
    id: "ceres",
    location: "Ceres",
    locationDetail: "The largest thing in the asteroid belt",
    distance: "About 414 million kilometres from the Sun",
    reflection:
      "A dwarf planet between Mars and Jupiter. Its surface has bright patches of salt, probably left behind where salty water came up from below.",
  },
  {
    id: "triton",
    location: "Triton",
    locationDetail: "Neptune's moon that goes the wrong way",
    distance: "About 4.5 billion kilometres from the Sun",
    reflection:
      "The only large moon that circles its planet backwards. It may once have lived out near Pluto, until Neptune caught it. Geysers of nitrogen erupt from its frozen ground.",
  },
  {
    id: "sun",
    location: "The Sun",
    locationDetail: "The star we live beside",
    distance: "About 150 million kilometres",
    reflection:
      "Its light takes about eight minutes to reach you. It is an ordinary star, but more than a million Earths would fit inside it.",
  },
  {
    id: "3i-atlas",
    location: "3I/ATLAS",
    locationDetail: "A comet from another star system",
    distance: "On its way out of the Solar System",
    reflection:
      "Found in July 2025, the third visitor ever found from beyond the Solar System. It passed the Sun that October at about 246,000 km an hour, and it will not be back.",
  },
];

// The two sets take turns, so new places are met between the familiar ones.
const OBSERVATORY_ENTRIES_BASE: ObservatoryEntryBase[] = FIRST_ENTRIES.flatMap(
  (entry, i) => (SECOND_ENTRIES[i] ? [entry, SECOND_ENTRIES[i]] : [entry]),
);
const SECOND_REVIEWED_AT = "2026-12-22";
const SECOND_IDS = new Set(SECOND_ENTRIES.map((entry) => entry.id));

const OBSERVATORY_SOURCE_BY_ID: Partial<
  Record<string, readonly [ScientificSourceId, ...ScientificSourceId[]]>
> = {
  andromeda: ["nasaAndromeda"],
  voyager: ["nasaVoyager"],
  "pale-blue-dot": ["nasaVoyager"],
  pillars: ["nasaNebulae"],
  "sagittarius-a": ["nasaBlackHoles", "s4716Study"],
  proxima: ["nasaProxima"],
  betelgeuse: ["nasaBetelgeuse"],
  "bootes-void": ["nasaGalaxies"],
  "cosmic-background": ["nasaCmb"],
  "orion-nebula": ["nasaNebulae"],
  titan: ["nasaTitan"],
  "olympus-mons": ["nasaSolarSystem"],
  "kepler-442b": ["nasaKepler442b"],
  europa: ["nasaEuropa"],
  "messier-87": ["ehtM87", "nasaBlackHoles"],
  "barnards-star": ["nasaBarnard"],
  "whirlpool-galaxy": ["nasaGalaxies"],
  vega: ["nasaStars", "esaGaia"],
  "lagoon-nebula": ["nasaNebulae"],
  "hercules-corona-borealis": ["greatWallPaper", "greatWall2025"],
  "tau-ceti": ["nasaStars", "nasaExoplanets"],
  "great-red-spot": ["nasaSolarSystem"],
  "carina-nebula": ["nasaNebulae"],
  "perseus-cluster": ["nasaGalaxies"],
  pleiades: ["nasaStars"],
  "eridanus-void": ["eridanusDes", "eridanusStudy"],
  "edge-observable": ["nasaUniverseOverview"],
  "alpha-centauri": ["nasaAlphaCentauri"],
  "galactic-center": ["nasaMilkyWay", "nasaBlackHoles"],
  "cosmic-web": ["nasaGalaxies"],
  enceladus: ["nasaEnceladus"],
  "horsehead-nebula": ["nasaHorsehead", "esaHorsehead"],
  venus: ["nasaVenus"],
  "trappist-1": ["nasaTrappist"],
  io: ["nasaIo", "nasaActiveMoons"],
  "m13-hercules": ["esaM13"],
  "halleys-comet": ["nasaHalley"],
  "sombrero-galaxy": ["nasaSombrero"],
  webb: ["esaWebb"],
  neptune: ["nasaNeptune"],
  hyades: ["nasaHyades"],
  ganymede: ["nasaGanymede"],
  "triangulum-galaxy": ["nasaTriangulum"],
  mercury: ["nasaMercury"],
  "51-pegasi-b": ["nasaExoplanetYears"],
  bennu: ["nasaBennu"],
  "large-magellanic-cloud": ["nasaLmc"],
  pluto: ["nasaPluto"],
  "beehive-cluster": ["nasaBeehive"],
  "valles-marineris": ["esaVallesMarineris", "npsGrandCanyon"],
  "parker-solar-probe": ["nasaParker"],
  uranus: ["nasaUranus"],
  "omega-centauri": ["nasaOmegaCentauri"],
  phobos: ["nasaMars"],
  polaris: ["nasaPolaris"],
  oumuamua: ["nasaAtlas"],
  ceres: ["nasaCeres"],
  triton: ["nasaTenMoons"],
  sun: ["nasaSolarSystem"],
  "3i-atlas": ["nasaAtlas"],
};

const DISPUTED_OBSERVATORY_IDS = new Set([
  "hercules-corona-borealis",
  "eridanus-void",
]);

const MODEL_DEPENDENT_OBSERVATORY_IDS = new Set([
  "betelgeuse",
  "europa",
  "tau-ceti",
]);

export const OBSERVATORY_ENTRIES: ObservatoryEntry[] =
  OBSERVATORY_ENTRIES_BASE.map((entry) => ({
    ...entry,
    science:
      entry.id === "voyager"
        ? scientificMeta({
            classification: "dynamic",
            reviewedAt: CONTENT_REVIEWED_AT,
            reviewBy: "2027-09-16",
            sourceIds: ["nasaVoyager"],
            precisionNote:
              "Mission status and distance change; wording is reviewed annually.",
          })
        : scientificMeta({
            classification: DISPUTED_OBSERVATORY_IDS.has(entry.id)
              ? "disputed"
              : MODEL_DEPENDENT_OBSERVATORY_IDS.has(entry.id)
                ? "model-dependent"
                : "estimate",
            reviewedAt: SECOND_IDS.has(entry.id)
              ? SECOND_REVIEWED_AT
              : CONTENT_REVIEWED_AT,
            sourceIds:
              OBSERVATORY_SOURCE_BY_ID[entry.id] ??
              (["nasaUniverseOverview"] as const),
            precisionNote:
              "Distances and sizes are rounded; reflective text is interpretation, not measurement.",
          }),
  }));

/**
 * The entry for a given date. The notification scheduler needs this for future
 * dates, so the day-of-year maths cannot read Date.now() directly.
 */
export function getEntryForDate(date: Date): ObservatoryEntry {
  // Counted in calendar days, so the entry changes at midnight all year, summer time included,
  // and the turn through the list carries straight on into a new year.
  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  return OBSERVATORY_ENTRIES[day % OBSERVATORY_ENTRIES.length];
}

export function getTodaysEntry(): ObservatoryEntry {
  return getEntryForDate(new Date());
}
