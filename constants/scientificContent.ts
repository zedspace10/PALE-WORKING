export type ScientificClassification =
  "fact" | "estimate" | "model-dependent" | "disputed" | "dynamic" | "poetic";

export interface ScientificSource {
  id: string;
  title: string;
  url: string;
  publisher: string;
}

export const SCIENTIFIC_SOURCES = {
  nasaUniverseOverview: {
    id: "nasa-universe-overview",
    title: "Universe Overview",
    url: "https://science.nasa.gov/universe/overview/",
    publisher: "NASA Science",
  },
  nasaBigBang: {
    id: "nasa-big-bang-qa",
    title: "Big Bang Q&A",
    url: "https://science.nasa.gov/mission/webb/big-bang-q-and-a/",
    publisher: "NASA Science",
  },
  nasaGlossary: {
    id: "nasa-universe-glossary",
    title: "Universe Glossary",
    url: "https://science.nasa.gov/universe/glossary/",
    publisher: "NASA Science",
  },
  nasaUniverseAge: {
    id: "nasa-universe-age",
    title: "What is the Universe?",
    url: "https://science.nasa.gov/exoplanets/what-is-the-universe/",
    publisher: "NASA Science",
  },
  nasaMoonPhases: {
    id: "nasa-moon-phases",
    title: "Moon Phases",
    url: "https://science.nasa.gov/moon/moon-phases/",
    publisher: "NASA Science",
  },
  nasaMoonFacts: {
    id: "nasa-moon-facts",
    title: "Moon Facts",
    url: "https://science.nasa.gov/moon/facts/",
    publisher: "NASA Science",
  },
  nasaProxima: {
    id: "nasa-proxima-centauri",
    title: "Proxima Centauri",
    url: "https://science.nasa.gov/asset/hubble/proxima-centauri/",
    publisher: "NASA Science",
  },
  nasaBarnard: {
    id: "nasa-barnards-star",
    title: "Barnard's Star",
    url: "https://astrobiology.nasa.gov/news/barnards-star/",
    publisher: "NASA Astrobiology",
  },
  nasaVoyager: {
    id: "nasa-voyager-faq",
    title: "Voyager Frequently Asked Questions",
    url: "https://science.nasa.gov/mission/voyager/frequently-asked-questions/",
    publisher: "NASA Science",
  },
  nasaDoubleCluster: {
    id: "nasa-double-cluster",
    title: "Double Cluster in Perseus",
    url: "https://science.nasa.gov/image-detail/double-cluster-in-perseus/",
    publisher: "NASA Science",
  },
  nasaBarycenter: {
    id: "nasa-barycenter",
    title: "What Is a Barycenter?",
    url: "https://spaceplace.nasa.gov/barycenter/en/",
    publisher: "NASA Space Place",
  },
  nasaAndromeda: {
    id: "nasa-andromeda-future",
    title: "Hubble Casts Doubt on Galactic Collision",
    url: "https://science.nasa.gov/missions/hubble/apocalypse-when-hubble-casts-doubt-on-certainty-of-galactic-collision/",
    publisher: "NASA Science",
  },
  nasaSolarSystem: {
    id: "nasa-solar-system",
    title: "Our Solar System",
    url: "https://science.nasa.gov/solar-system/",
    publisher: "NASA Science",
  },
  nasaSolarSystemFormation: {
    id: "nasa-solar-system-formation",
    title: "Solar System: Facts and Formation",
    url: "https://science.nasa.gov/solar-system/solar-system-facts/",
    publisher: "NASA Science",
  },
  nasaMoonFormation: {
    id: "nasa-moon-formation",
    title: "Moon Formation",
    url: "https://science.nasa.gov/moon/formation/",
    publisher: "NASA Science",
  },
  nasaStars: {
    id: "nasa-stars",
    title: "Stars",
    url: "https://science.nasa.gov/universe/stars/",
    publisher: "NASA Science",
  },
  nasaNebulae: {
    id: "nasa-nebulae",
    title: "Hubble's Nebulae",
    url: "https://science.nasa.gov/mission/hubble/science/universe-uncovered/hubble-nebulae/",
    publisher: "NASA Science",
  },
  nasaGalaxies: {
    id: "nasa-galaxies",
    title: "Galaxies",
    url: "https://science.nasa.gov/universe/galaxies/",
    publisher: "NASA Science",
  },
  nasaExoplanets: {
    id: "nasa-exoplanets",
    title: "Exoplanets",
    url: "https://science.nasa.gov/exoplanets/",
    publisher: "NASA Science",
  },
  nasaKepler442b: {
    id: "nasa-kepler-442b",
    title: "Kepler-442 b",
    url: "https://science.nasa.gov/exoplanet-catalog/kepler-442-b/",
    publisher: "NASA Science",
  },
  nasaTitan: {
    id: "nasa-titan-facts",
    title: "Titan Facts",
    url: "https://science.nasa.gov/saturn/moons/titan/facts/",
    publisher: "NASA Science",
  },
  nasaEuropa: {
    id: "nasa-europa-facts",
    title: "Europa Facts",
    url: "https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/",
    publisher: "NASA Science",
  },
  nasaRingNebula: {
    id: "nasa-ring-nebula",
    title: "Messier 57: The Ring Nebula",
    url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-57/",
    publisher: "NASA Science",
  },
  nasaMilkyWay: {
    id: "nasa-milky-way",
    title: "The Milky Way Galaxy",
    url: "https://science.nasa.gov/universe/galaxies/our-milky-way-galaxy/",
    publisher: "NASA Science",
  },
  nasaBetelgeuse: {
    id: "nasa-betelgeuse",
    title: "What Is Betelgeuse?",
    url: "https://science.nasa.gov/universe/what-is-betelgeuse-inside-the-strange-volatile-star/",
    publisher: "NASA Science",
  },
  nasaAlphaCentauri: {
    id: "nasa-alpha-centauri",
    title: "Alpha Centauri in Centaurus",
    url: "https://science.nasa.gov/resource/alpha-centauri-in-the-constellation-of-centaurus-the-centaur/",
    publisher: "NASA Science",
  },
  nasaCmb: {
    id: "nasa-cosmic-background",
    title: "Cosmic Microwave Background",
    url: "https://science.nasa.gov/universe/cosmology/cosmic-microwave-background/",
    publisher: "NASA Science",
  },
  nasaBlackHoles: {
    id: "nasa-black-holes",
    title: "Black Holes",
    url: "https://science.nasa.gov/universe/black-holes/",
    publisher: "NASA Science",
  },
  greatWallPaper: {
    id: "great-wall-paper",
    title: "Possible Structure at Redshift Two",
    url: "https://arxiv.org/abs/1311.1104",
    publisher: "Monthly Notices of the Royal Astronomical Society",
  },
  eridanusStudy: {
    id: "eridanus-supervoid-study",
    title: "Detection of a Supervoid Aligned with the CMB Cold Spot",
    url: "https://academic.oup.com/mnras/article/450/1/288/992031",
    publisher: "Monthly Notices of the Royal Astronomical Society",
  },
  eridanusDes: {
    id: "eridanus-dark-energy-survey",
    title: "The DES view of the Eridanus supervoid and the CMB Cold Spot",
    url: "https://arxiv.org/abs/2112.07699",
    publisher: "Dark Energy Survey Collaboration",
  },
  ehtM87: {
    id: "eht-m87-imaging",
    title:
      "First M87 Event Horizon Telescope Results. IV. Imaging the Central Supermassive Black Hole",
    url: "https://arxiv.org/abs/1906.11241",
    publisher: "Event Horizon Telescope Collaboration",
  },
  s4716Study: {
    id: "s4716-four-year-orbit",
    title: "Observation of S4716, a Star with a 4 yr Orbit around Sgr A*",
    url: "https://arxiv.org/abs/2207.02142",
    publisher: "The Astrophysical Journal",
  },
  greatWall2025: {
    id: "great-wall-2025",
    title:
      "Scanning the Universe for Large-Scale Structures using Gamma-Ray Bursts",
    url: "https://arxiv.org/abs/2504.05354",
    publisher: "arXiv",
  },
  esaHorsehead: {
    id: "esa-webb-horsehead",
    title: "Webb captures iconic Horsehead Nebula in unprecedented detail",
    url: "https://www.esa.int/ESA_Multimedia/Images/2024/04/Webb_captures_iconic_Horsehead_Nebula_in_unprecedented_detail",
    publisher: "European Space Agency",
  },
  noaaTwilight: {
    id: "noaa-twilight",
    title: "Solar Calculation Glossary",
    url: "https://gml.noaa.gov/grad/solcalc/glossary.html",
    publisher: "NOAA Global Monitoring Laboratory",
  },
  esaGaia: {
    id: "esa-gaia-catalogue",
    title: "Gaia Data Release 3",
    url: "https://www.cosmos.esa.int/web/gaia/dr3",
    publisher: "European Space Agency",
  },
  smithsonianHumanOrigins: {
    id: "smithsonian-human-origins",
    title: "Human Evolution Research",
    url: "https://humanorigins.si.edu/research",
    publisher: "Smithsonian Institution",
  },
  smithsonianDeepTime: {
    id: "smithsonian-deep-time",
    title: "David H. Koch Hall of Fossils – Deep Time",
    url: "https://naturalhistory.si.edu/exhibits/david-h-koch-hall-fossils-deep-time",
    publisher: "Smithsonian National Museum of Natural History",
  },
  nasaAstrobiologyStrategy: {
    id: "nasa-astrobiology-strategy",
    title: "NASA Astrobiology Strategy",
    url: "https://astrobiology.nasa.gov/uploads/filer_public/01/28/01283266-e401-4dcb-8e05-3918b21edb79/nasa_astrobiology_strategy_2015_151008.pdf",
    publisher: "NASA Astrobiology",
  },
  nasaHistory: {
    id: "nasa-history",
    title: "NASA History",
    url: "https://www.nasa.gov/history/",
    publisher: "NASA",
  },
  ligoFirstDetection: {
    id: "ligo-first-detection",
    title: "Observation of Gravitational Waves from a Binary Black Hole Merger",
    url: "https://www.ligo.org/science/Publication-GW150914/",
    publisher: "LIGO Scientific Collaboration",
  },
  ehtFirstImage: {
    id: "eht-first-image",
    title: "Astronomers Capture First Image of a Black Hole",
    url: "https://eventhorizontelescope.org/press-release-april-10-2019-astronomers-capture-first-image-black-hole",
    publisher: "Event Horizon Telescope Collaboration",
  },
  nasaWebb: {
    id: "nasa-webb",
    title: "James Webb Space Telescope",
    url: "https://science.nasa.gov/mission/webb/",
    publisher: "NASA Science",
  },
  nasaWebbCarbonDioxide: {
    id: "nasa-webb-carbon-dioxide",
    title: "Webb Detects Carbon Dioxide in an Exoplanet Atmosphere",
    url: "https://science.nasa.gov/missions/webb/nasas-webb-detects-carbon-dioxide-in-exoplanet-atmosphere/",
    publisher: "NASA Science",
  },
  nasaEnceladus: {
    id: "nasa-enceladus",
    title: "Enceladus",
    url: "https://science.nasa.gov/saturn/moons/enceladus/",
    publisher: "NASA Science",
  },
  nasaHorsehead: {
    id: "nasa-horsehead",
    title: "Horsehead Nebula (Infrared)",
    url: "https://science.nasa.gov/asset/hubble/horsehead-nebula-infrared/",
    publisher: "NASA Science",
  },
  nasaVenus: {
    id: "nasa-venus",
    title: "All About Venus",
    url: "https://spaceplace.nasa.gov/all-about-venus/en/",
    publisher: "NASA Space Place",
  },
  nasaTrappist: {
    id: "nasa-trappist",
    title: "Day of Discovery: 7 Earth-Size Planets",
    url: "https://science.nasa.gov/universe/exoplanets/day-of-discovery-7-earth-size-planets/",
    publisher: "NASA Science",
  },
  nasaIo: {
    id: "nasa-io",
    title: "Io Facts",
    url: "https://science.nasa.gov/jupiter/jupiter-moons/io/facts/",
    publisher: "NASA Science",
  },
  nasaActiveMoons: {
    id: "nasa-active-moons",
    title: "Moons: Active Worlds",
    url: "https://science.nasa.gov/asset/webb/moons-active-worlds/",
    publisher: "NASA Science",
  },
  esaM13: {
    id: "esa-m-13",
    title: "The Crowded Heart of the Hercules Globular Cluster",
    url: "https://esahubble.org/images/potw1011a/",
    publisher: "ESA/Hubble",
  },
  nasaHalley: {
    id: "nasa-halley",
    title: "1P/Halley",
    url: "https://science.nasa.gov/solar-system/comets/1p-halley/",
    publisher: "NASA Science",
  },
  nasaSombrero: {
    id: "nasa-sombrero",
    title: "Sombrero Galaxy",
    url: "https://science.nasa.gov/asset/hubble/sombrero-galaxy/",
    publisher: "NASA Science",
  },
  esaWebb: {
    id: "esa-webb",
    title: "Webb Factsheet",
    url: "https://www.esa.int/Science_Exploration/Space_Science/Webb/Webb_factsheet",
    publisher: "European Space Agency",
  },
  nasaNeptune: {
    id: "nasa-neptune",
    title: "Neptune Facts",
    url: "https://science.nasa.gov/neptune/facts/",
    publisher: "NASA Science",
  },
  nasaHyades: {
    id: "nasa-hyades",
    title: "The Hyades Star Cluster",
    url: "https://science.nasa.gov/solar-system/skywatching/night-sky-network/spot-the-young-stars-of-the-hyades-and-pleiades/",
    publisher: "NASA Science",
  },
  nasaGanymede: {
    id: "nasa-ganymede",
    title: "Ganymede Facts",
    url: "https://science.nasa.gov/jupiter/jupiter-moons/ganymede/facts/",
    publisher: "NASA Science",
  },
  nasaTriangulum: {
    id: "nasa-triangulum",
    title: "Messier 33",
    url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-33/",
    publisher: "NASA Science",
  },
  nasaMercury: {
    id: "nasa-mercury",
    title: "All About Mercury",
    url: "https://spaceplace.nasa.gov/all-about-mercury/en/",
    publisher: "NASA Space Place",
  },
  nasaExoplanetYears: {
    id: "nasa-exoplanet-years",
    title: "10 Things: Exoplanets 101",
    url: "https://science.nasa.gov/universe/10-things-exoplanets-101/",
    publisher: "NASA Science",
  },
  nasaBennu: {
    id: "nasa-bennu",
    title: "Bennu Sample Reveals Mix of Life's Ingredients",
    url: "https://www.nasa.gov/news-release/nasas-asteroid-bennu-sample-reveals-mix-of-lifes-ingredients/",
    publisher: "NASA",
  },
  nasaLmc: {
    id: "nasa-lmc",
    title: "The Large Cloud of Magellan",
    url: "https://apod.nasa.gov/apod/ap230907.html",
    publisher: "NASA",
  },
  nasaPluto: {
    id: "nasa-pluto",
    title: "Pluto Facts",
    url: "https://science.nasa.gov/dwarf-planets/pluto/facts/",
    publisher: "NASA Science",
  },
  nasaBeehive: {
    id: "nasa-beehive",
    title: "Messier 44",
    url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-44/",
    publisher: "NASA Science",
  },
  esaVallesMarineris: {
    id: "esa-valles-marineris",
    title: "Mars Express Peers into Mars' Grand Canyon",
    url: "https://scienceinschool.web.cern.ch/article/2022/peer-into-mars-grand-canyon",
    publisher: "Science in School, with ESA",
  },
  npsGrandCanyon: {
    id: "nps-grand-canyon",
    title: "Grand Canyon: Frequently Asked Questions",
    url: "https://www.nps.gov/grca/faqs.htm",
    publisher: "US National Park Service",
  },
  nasaParker: {
    id: "nasa-parker",
    title: "Parker Solar Probe Makes History",
    url: "https://hub.jhu.edu/2025/01/02/parker-solar-probe-makes-closest-pass-to-sun",
    publisher: "Johns Hopkins University",
  },
  nasaUranus: {
    id: "nasa-uranus",
    title: "Uranus Facts",
    url: "https://science.nasa.gov/uranus/facts/",
    publisher: "NASA Science",
  },
  nasaOmegaCentauri: {
    id: "nasa-omega-centauri",
    title: "Caldwell 80",
    url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-80/",
    publisher: "NASA Science",
  },
  nasaMars: {
    id: "nasa-mars",
    title: "Mars Facts",
    url: "https://science.nasa.gov/mars/facts/",
    publisher: "NASA Science",
  },
  nasaPolaris: {
    id: "nasa-polaris",
    title: "There's More to the North Star Than Meets the Eye",
    url: "https://science.nasa.gov/missions/hubble/theres-more-to-the-north-star-than-meets-the-eye/",
    publisher: "NASA Science",
  },
  nasaAtlas: {
    id: "nasa-atlas",
    title: "3I/ATLAS Facts and FAQs",
    url: "https://science.nasa.gov/solar-system/comets/3i-atlas/3i-atlas-facts-and-faqs/",
    publisher: "NASA Science",
  },
  nasaCeres: {
    id: "nasa-ceres",
    title: "Ceres Facts",
    url: "https://science.nasa.gov/dwarf-planets/ceres/",
    publisher: "NASA Science",
  },
  nasaTenMoons: {
    id: "nasa-ten-moons",
    title: "10 Things About Our Solar System's Most Marvelous Moons",
    url: "https://science.nasa.gov/solar-system/moons/10-things-about-our-solar-systems-most-marvelous-moons/",
    publisher: "NASA Science",
  },
} as const satisfies Record<string, ScientificSource>;

export type ScientificSourceId = keyof typeof SCIENTIFIC_SOURCES;

interface ScientificMetaBase {
  sourceIds: readonly [ScientificSourceId, ...ScientificSourceId[]];
  reviewedAt: string;
  precisionNote?: string;
  conditions?: readonly string[];
}

export type ScientificContentMeta =
  | (ScientificMetaBase & {
      classification: "dynamic";
      reviewBy: string;
    })
  | (ScientificMetaBase & {
      classification: Exclude<ScientificClassification, "dynamic">;
      reviewBy?: string;
    });

export interface ScientificItem {
  id: string;
  science: ScientificContentMeta;
}

export interface CanonicalClaim {
  itemId: string;
  subject: string;
  property: string;
  value: string;
}

export const CONTENT_REVIEWED_AT = "2026-12-31";

export function scientificMeta(
  meta: ScientificContentMeta,
): ScientificContentMeta {
  return meta;
}

export function getSourceAccessibilityLabel(source: ScientificSource): string {
  return `Open source: ${source.title}, ${source.publisher}`;
}

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

export function validateScientificItems(
  collectionName: string,
  items: readonly ScientificItem[],
  now: Date = new Date(),
): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const today = now.toISOString().slice(0, 10);

  for (const item of items) {
    const prefix = `${collectionName}:${item.id || "<missing-id>"}`;
    if (!item.id.trim()) errors.push(`${prefix} is missing a stable id`);
    if (ids.has(item.id)) errors.push(`${prefix} duplicates a stable id`);
    ids.add(item.id);

    const meta = item.science;
    if (!meta) {
      errors.push(`${prefix} is missing scientific metadata`);
      continue;
    }
    if (!isIsoDate(meta.reviewedAt)) {
      errors.push(`${prefix} has an invalid reviewedAt date`);
    }
    if (!meta.sourceIds.length) {
      errors.push(`${prefix} has no primary source`);
    }
    for (const sourceId of meta.sourceIds) {
      if (!SCIENTIFIC_SOURCES[sourceId]) {
        errors.push(`${prefix} references unknown source ${sourceId}`);
      }
    }
    if (meta.classification === "dynamic") {
      if (!isIsoDate(meta.reviewBy)) {
        errors.push(`${prefix} has an invalid reviewBy date`);
      } else if (meta.reviewBy < today) {
        errors.push(`${prefix} expired on ${meta.reviewBy}`);
      }
    }
  }

  return errors;
}

export function validateCanonicalClaims(
  claims: readonly CanonicalClaim[],
): string[] {
  const errors: string[] = [];
  const canonical = new Map<string, CanonicalClaim>();

  for (const claim of claims) {
    const key = `${claim.subject}:${claim.property}`;
    const existing = canonical.get(key);
    if (existing && existing.value !== claim.value) {
      errors.push(
        `${claim.itemId} contradicts ${existing.itemId} for ${key}: ${claim.value} != ${existing.value}`,
      );
      continue;
    }
    canonical.set(key, claim);
  }

  return errors;
}
