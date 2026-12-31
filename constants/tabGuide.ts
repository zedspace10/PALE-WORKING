/**
 * The guide to NOURI's five places, shown once after the opening screens.
 */

export const GUIDE_SEEN_KEY = "@pale_guide_seen";

export interface GuideStep {
  /** Its place along the tab bar, from the left. */
  tab: number;
  route:
    | "/(tabs)"
    | "/(tabs)/shift"
    | "/(tabs)/you"
    | "/(tabs)/notes"
    | "/(tabs)/explore";
  title: string;
  body: string;
}

export const GUIDE_STEPS: GuideStep[] = [
  {
    tab: 0,
    route: "/(tabs)",
    title: "Home",
    body: "A point of light for where you are, and where to start. Tonight's Sky and the Observatory are both here.",
  },
  {
    tab: 1,
    route: "/(tabs)/shift",
    title: "Shift",
    body: "A one minute journey from Earth out to everything we can see. You can also wander by yourself, or fall into a black hole.",
  },
  {
    tab: 2,
    route: "/(tabs)/you",
    title: "You",
    body: "Where you are in the Milky Way. Tap it to fall in, to the Sun and then to Earth, and see how fast each one carries you.",
  },
  {
    tab: 3,
    route: "/(tabs)/notes",
    title: "Notes",
    body: "Write something down. Keep it on your phone, or send it to a star and follow it on its way.",
  },
  {
    tab: 4,
    route: "/(tabs)/explore",
    title: "Explore",
    body: "Places in the universe, from the Moon to the edge of what we can see, and new pictures from Hubble, Webb and other telescopes.",
  },
];

export const GUIDE_TAB_COUNT = 5;
/** Height of the tab bar, as set in app/(tabs)/_layout.tsx. */
export const TAB_BAR_HEIGHT = 58;

/** Where the guide's ring sits: over the tab, in a screen `width` by `height`. */
export function tabCentre(tab: number, width: number, height: number) {
  return {
    x: ((tab + 0.5) * width) / GUIDE_TAB_COUNT,
    y: height - TAB_BAR_HEIGHT / 2,
  };
}
