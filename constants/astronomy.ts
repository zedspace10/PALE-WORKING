import { Coordinates, isValidCoordinates } from "@/constants/location";

export interface EquatorialCoordinates {
  ra: number;
  dec: number;
}

export interface HorizontalCoordinates {
  alt: number;
  az: number;
}

export function getLocalSiderealTime(lng: number, at: Date): number {
  if (!Number.isFinite(lng) || !Number.isFinite(at.getTime())) {
    throw new Error("Sidereal time requires a finite longitude and date");
  }
  const julianDate = at.getTime() / 86_400_000 + 2_440_587.5;
  const centuries = (julianDate - 2_451_545) / 36_525;
  const meanSiderealDegrees =
    280.46061837 +
    360.98564736629 * (julianDate - 2_451_545) +
    0.000387933 * centuries * centuries;
  return (((meanSiderealDegrees + lng) % 360) + 360) % 360;
}

export function equatorialToHorizontal(
  equatorial: EquatorialCoordinates,
  location: Coordinates,
  at: Date,
): HorizontalCoordinates {
  if (
    !isValidCoordinates(location) ||
    !Number.isFinite(equatorial.ra) ||
    !Number.isFinite(equatorial.dec) ||
    equatorial.dec < -90 ||
    equatorial.dec > 90 ||
    !Number.isFinite(at.getTime())
  ) {
    throw new Error("Altitude/azimuth requires valid coordinates and date");
  }

  const lst = getLocalSiderealTime(location.lng, at);
  const hourAngle = (((lst - equatorial.ra) % 360) + 360) % 360;
  const hourAngleRad = (hourAngle * Math.PI) / 180;
  const declinationRad = (equatorial.dec * Math.PI) / 180;
  const latitudeRad = (location.lat * Math.PI) / 180;
  const sinAltitude =
    Math.sin(declinationRad) * Math.sin(latitudeRad) +
    Math.cos(declinationRad) * Math.cos(latitudeRad) * Math.cos(hourAngleRad);
  const altitudeRad = Math.asin(Math.max(-1, Math.min(1, sinAltitude)));
  const altitude = (altitudeRad * 180) / Math.PI;
  const cosAltitude = Math.cos(altitudeRad);
  const cosAzimuth =
    cosAltitude > 0.0001
      ? (Math.sin(declinationRad) - Math.sin(latitudeRad) * sinAltitude) /
        (Math.cos(latitudeRad) * cosAltitude)
      : 0;
  let azimuth =
    (Math.acos(Math.max(-1, Math.min(1, cosAzimuth))) * 180) / Math.PI;
  if (Math.sin(hourAngleRad) > 0) azimuth = 360 - azimuth;
  return { alt: altitude, az: azimuth };
}

const RAD = Math.PI / 180;
const wrap360 = (x: number) => ((x % 360) + 360) % 360;

function daysSinceJ2000(at: Date): number {
  return at.getTime() / 86_400_000 + 2_440_587.5 - 2_451_545;
}

/**
 * The Moon's place along the ecliptic, in degrees: the main wobbles in its orbit (from Meeus,
 * Astronomical Algorithms, chapter 47, largest terms only). Good to about a tenth of a degree.
 */
function moonEcliptic(at: Date): { lon: number; lat: number } {
  const d = daysSinceJ2000(at);
  const L = 218.316 + 13.176396 * d; // mean longitude
  const Mm = (134.963 + 13.064993 * d) * RAD; // the Moon's mean anomaly
  const Ms = (357.529 + 0.98560028 * d) * RAD; // the Sun's mean anomaly
  const D = (297.85 + 12.190749 * d) * RAD; // mean elongation from the Sun
  const F = (93.272 + 13.22935 * d) * RAD; // argument of latitude
  const lon =
    L +
    6.2888 * Math.sin(Mm) +
    1.274 * Math.sin(2 * D - Mm) +
    0.6583 * Math.sin(2 * D) +
    0.2136 * Math.sin(2 * Mm) -
    0.1851 * Math.sin(Ms) -
    0.1143 * Math.sin(2 * F) +
    0.0588 * Math.sin(2 * D - 2 * Mm) +
    0.0571 * Math.sin(2 * D - Ms - Mm) +
    0.0533 * Math.sin(2 * D + Mm) +
    0.0458 * Math.sin(2 * D - Ms) -
    0.0409 * Math.sin(Ms - Mm) -
    0.0347 * Math.sin(D) -
    0.0304 * Math.sin(Ms + Mm);
  const lat =
    5.1281 * Math.sin(F) +
    0.2806 * Math.sin(Mm + F) +
    0.2777 * Math.sin(Mm - F) +
    0.1732 * Math.sin(2 * D - F) +
    0.0554 * Math.sin(2 * D - Mm + F) +
    0.0463 * Math.sin(2 * D - Mm - F);
  return { lon: wrap360(lon), lat };
}

/** The Sun's place along the ecliptic, in degrees (good to about a hundredth of a degree). */
function sunEclipticLongitude(at: Date): number {
  const d = daysSinceJ2000(at);
  const g = (357.528 + 0.9856003 * d) * RAD;
  return wrap360(
    280.46 + 0.9856474 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g),
  );
}

export function getMoonPosition(at: Date): EquatorialCoordinates {
  const { lon, lat } = moonEcliptic(at);
  const obliquity = 23.439 * RAD;
  const longitudeRad = lon * RAD;
  const latitudeRad = lat * RAD;
  const ra =
    Math.atan2(
      Math.sin(longitudeRad) * Math.cos(obliquity) -
        Math.tan(latitudeRad) * Math.sin(obliquity),
      Math.cos(longitudeRad),
    ) / RAD;
  const dec =
    Math.asin(
      Math.sin(latitudeRad) * Math.cos(obliquity) +
        Math.cos(latitudeRad) * Math.sin(obliquity) * Math.sin(longitudeRad),
    ) / RAD;
  return { ra: wrap360(ra), dec };
}

/**
 * Where the Moon is in its cycle, from 0 (new) through 0.5 (full) back to 1, worked out from how
 * far the Moon actually is from the Sun along the sky today, not from an average month.
 */
export function getMoonPhaseFraction(at: Date): number {
  return wrap360(moonEcliptic(at).lon - sunEclipticLongitude(at)) / 360;
}

/** How much of the Moon's face is lit, from 0 to 1, from the real angle between Moon and Sun. */
export function getMoonIllumination(at: Date): number {
  const { lon, lat } = moonEcliptic(at);
  const cosElongation =
    Math.cos(lat * RAD) * Math.cos((lon - sunEclipticLongitude(at)) * RAD);
  return (1 - cosElongation) / 2;
}

/**
 * Whether the coming night (or the one under way, before 6am) is the night of the full Moon: the
 * exact moment falls between noon and the next noon, in the person's own time.
 */
export function isFullMoonNight(now: Date): boolean {
  const noon = new Date(now);
  if (now.getHours() < 6) noon.setDate(noon.getDate() - 1);
  noon.setHours(12, 0, 0, 0);
  const nextNoon = new Date(noon);
  nextNoon.setDate(nextNoon.getDate() + 1);
  const before = getMoonPhaseFraction(noon);
  const after = getMoonPhaseFraction(nextNoon);
  return before >= 0.4 && before < 0.5 && after >= 0.5;
}
