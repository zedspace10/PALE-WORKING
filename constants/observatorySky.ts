/**
 * Whether tonight's Observatory entry can be seen from where someone is. Only for things people can
 * find with their own eyes or ordinary binoculars; for the rest there is nothing honest to point at,
 * so nothing is said.
 */
import { fixedSky } from "@/constants/skyTonight";
import type { Coordinates } from "@/constants/location";
import { getPlanetSkyPlacement, type PlanetId } from "@/constants/planets";

type Target =
  | { ra: number; dec: number; binoculars?: boolean }
  | { planet: PlanetId; name: string };

const JUPITER: Target = { planet: "jupiter", name: "Jupiter" };
const SATURN: Target = { planet: "saturn", name: "Saturn" };
const MARS: Target = { planet: "mars", name: "Mars" };

/** Right ascension and declination in degrees, or the planet it belongs to. */
const TARGETS: Record<string, Target> = {
  andromeda: { ra: 10.68, dec: 41.27, binoculars: true },
  betelgeuse: { ra: 88.79, dec: 7.41 },
  "orion-nebula": { ra: 83.82, dec: -5.39, binoculars: true },
  vega: { ra: 279.23, dec: 38.78 },
  pleiades: { ra: 56.87, dec: 24.12 },
  "alpha-centauri": { ra: 219.9, dec: -60.83 },
  polaris: { ra: 37.95, dec: 89.26 },
  hyades: { ra: 66.75, dec: 15.87 },
  "beehive-cluster": { ra: 130.05, dec: 19.62, binoculars: true },
  "m13-hercules": { ra: 250.42, dec: 36.46, binoculars: true },
  "omega-centauri": { ra: 201.7, dec: -47.48, binoculars: true },
  "large-magellanic-cloud": { ra: 80.89, dec: -69.76 },
  "carina-nebula": { ra: 161.26, dec: -59.87, binoculars: true },
  "lagoon-nebula": { ra: 270.9, dec: -24.38, binoculars: true },
  venus: { planet: "venus", name: "Venus" },
  europa: JUPITER,
  io: JUPITER,
  ganymede: JUPITER,
  "great-red-spot": JUPITER,
  titan: SATURN,
  enceladus: SATURN,
  "olympus-mons": MARS,
  "valles-marineris": MARS,
  phobos: MARS,
};

/** "Look south east, high up.", or null when there is nothing useful to say. */
export function observatoryTonight(
  id: string,
  where: Coordinates | null,
  now: Date,
): string | null {
  const target = TARGETS[id];
  if (!target) return null;
  if ("planet" in target) {
    const { name } = target;
    switch (getPlanetSkyPlacement(target.planet, now, where).placement) {
      case "evening":
        return `Look for ${name} in the west after sunset.`;
      case "late":
        return `${name} rises later this evening, in the east.`;
      case "morning":
        return `${name} rises before dawn, in the east.`;
      case "all-night":
        return `${name} is up for most of the night.`;
      case "in-glare":
        return `${name} is too close to the Sun to see right now.`;
    }
  }
  if (!where) return null;
  const sky = fixedSky(target.ra, target.dec, where, now);
  const help =
    target.binoculars && (sky.tone === "up" || sky.tone === "later")
      ? " Binoculars will help."
      : "";
  return sky.line + help;
}
