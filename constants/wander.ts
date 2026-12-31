/**
 * Wandering by yourself: the pictures Shift zooms through, with the person's own fingers in charge,
 * and things in them to tap. The places are measured from scripts/art/shift.py, as a share of the
 * picture from its middle.
 */
import { SHIFT_STAGES } from "@/constants/cosmicData";
import { DESTINATIONS } from "@/constants/notes";
import { CHILD_OFFSETS, SHIFT_MAX_ZOOM } from "@/constants/shiftZoom";

export interface Spot {
  name: string;
  line: string;
  x: number;
  y: number;
  /** The way in to the black hole journey. */
  blackHole?: boolean;
}

export interface WanderLevel {
  title: string;
  line: string;
  /** What to do here. */
  hint: string;
  spots: Spot[];
}

const lineFor = (id: string) =>
  DESTINATIONS.find((d) => d.id === id)?.line ?? "";

/** On an orbit: how far out, as a share of the picture's width in hundredths, and the angle. */
function planet(id: string, name: string, out: number, degrees: number): Spot {
  const a = (degrees * Math.PI) / 180;
  return {
    name,
    line: lineFor(id),
    x: (out * Math.cos(a)) / 100,
    y: (out * Math.sin(a)) / 100,
  };
}

const HOME_LINE = "Home. The only place we know of with life.";
const HINTS = [
  "Drag up, or pinch, to travel out",
  "Tap a planet",
  "Tap the centre of the galaxy",
  "Tap a galaxy",
  "Drag down to come home",
];

const SPOTS: Spot[][] = [
  [{ name: "Earth", line: HOME_LINE, x: 0, y: 0 }],
  [
    {
      name: "The Sun",
      line: "An ordinary star. More than a million Earths would fit inside it.",
      x: 0,
      y: 0,
    },
    planet("mercury", "Mercury", 7, 40),
    planet("venus", "Venus", 10, 150),
    {
      name: "Earth",
      line: HOME_LINE,
      x: CHILD_OFFSETS[1][0],
      y: CHILD_OFFSETS[1][1],
    },
    planet("mars", "Mars", 17, 250),
    planet("jupiter", "Jupiter", 25, 200),
    planet("saturn", "Saturn", 32, 320),
    planet("uranus", "Uranus", 39, 110),
    planet("neptune", "Neptune", 45, 20),
  ],
  [
    {
      name: "Sagittarius A*",
      line: lineFor("centre"),
      x: 0,
      y: 0,
      blackHole: true,
    },
    {
      name: "The Sun",
      line: "One star among a few hundred billion, with all of us going round it.",
      x: CHILD_OFFSETS[2][0],
      y: CHILD_OFFSETS[2][1],
    },
  ],
  [
    {
      name: "The Milky Way",
      line: "Our own galaxy. Every star you can see without a telescope is in it.",
      x: CHILD_OFFSETS[3][0],
      y: CHILD_OFFSETS[3][1],
    },
    {
      name: "Andromeda",
      line: "The nearest big galaxy. Its light takes 2.5 million years to reach us.",
      x: 0.2,
      y: -0.12,
    },
    {
      name: "Triangulum",
      line: lineFor("triangulum"),
      x: 0.29,
      y: 0.04,
    },
  ],
  [
    {
      name: "You are here",
      line: "In the middle of everything we can see. So is everyone, wherever they are.",
      x: 0,
      y: 0,
    },
  ],
];

export const WANDER_LEVELS: WanderLevel[] = SPOTS.map((spots, i) => ({
  title: SHIFT_STAGES[i].title,
  line: SHIFT_STAGES[i].subtitle,
  hint: HINTS[i],
  spots,
}));

export function clampZoom(z: number): number {
  return Math.min(SHIFT_MAX_ZOOM, Math.max(0, z));
}

/** Where a drag has taken the zoom: up the screen is outwards, two fifths of its height a level. */
export function zoomAfterDrag(from: number, dy: number, height: number) {
  return clampZoom(from - dy / (height * 0.4));
}

/** Where a pinch has taken it. Fingers closing together pull the camera back, as on a map. */
export function zoomAfterPinch(from: number, start: number, now: number) {
  if (start <= 0 || now <= 0) return from;
  return clampZoom(from - Math.log(now / start) / 1.3);
}

/** The picture to come to rest on: the one the movement was heading for. */
export function restingLevel(zoom: number, from: number, velocity: number) {
  const moved = zoom - from;
  // A clear movement always gets somewhere, even a small one.
  const nudge = Math.abs(moved) > 0.12 ? Math.sign(moved) * 0.34 : 0;
  const fling = Math.max(-0.6, Math.min(0.6, -velocity * 0.4));
  return Math.round(clampZoom(zoom + nudge + fling));
}

/** The thing nearest a tap, if it is close enough. `x` and `y` are points from the picture's middle. */
export function spotAt(
  level: number,
  x: number,
  y: number,
  size: number,
  reach = 34,
): Spot | null {
  let best: Spot | null = null;
  let nearest = reach;
  for (const spot of WANDER_LEVELS[level]?.spots ?? []) {
    const away = Math.hypot(spot.x * size - x, spot.y * size - y);
    if (away < nearest) {
      nearest = away;
      best = spot;
    }
  }
  return best;
}
