/**
 * Eclipses from 2027 to 2030, and what each looks like from where someone is. All worked out on the
 * phone, so a location never leaves it.
 *
 * For each eclipse of the Sun, the positions of the Moon and the Sun are kept (km from the middle of
 * the Earth, along the true equator and equinox of the day, from the ERFA astronomy library). How
 * much of the Sun is covered then follows from where on Earth a person is standing. For each eclipse of
 * the Moon, everyone sees the same thing at the same moment, so only the times are kept; they agree
 * with NASA's to about a minute.
 *
 * Faint eclipses of the Moon, where only the paler outer shadow touches it, are left out: most people
 * would not notice one.
 */
import { equatorialToHorizontal, getMoonPosition } from "@/constants/astronomy";
import type { Coordinates } from "@/constants/location";

type Vec = number[];

interface SolarEclipse {
  /** The middle of the eclipse for the Earth as a whole. */
  at: string;
  /** The Moon at 3 hours before, 90 minutes before, the middle, 90 minutes after and 3 hours after. */
  moon: Vec[];
  /** The Sun at 3 hours before, the middle and 3 hours after. */
  sun: Vec[];
}

interface LunarEclipse {
  at: string;
  /** When the dark shadow first touches the Moon, and when it leaves. */
  partial: string[];
  /** When the whole Moon is inside it, if it ever is. */
  total: string[] | null;
}

export const SOLAR_ECLIPSES: SolarEclipse[] = [
  {
    at: "2027-02-06T15:59Z",
    moon: [
      [290620, -254959, -113631],
      [294160, -251566, -111628],
      [297647, -248128, -109605],
      [301081, -244646, -107563],
      [304461, -241120, -105501],
    ],
    sun: [
      [108768788, -91435814, -39639290],
      [108991183, -91216717, -39544298],
      [109213050, -90997179, -39449115],
    ],
  },
  {
    at: "2027-08-02T10:06Z",
    moon: [
      [-220177, 257456, 113786],
      [-224817, 254298, 111820],
      [-229401, 251076, 109825],
      [-233925, 247789, 107802],
      [-238390, 244439, 105752],
    ],
    sun: [
      [-97185729, 107027281, 46397653],
      [-97427588, 106839154, 46316089],
      [-97669013, 106650552, 46234318],
    ],
  },
  {
    at: "2028-01-26T15:07Z",
    moon: [
      [230243, -306125, -131075],
      [234587, -303618, -129458],
      [238889, -301058, -127818],
      [243150, -298444, -126156],
      [247368, -295779, -124473],
    ],
    sun: [
      [86686659, -109256448, -47363127],
      [86951892, -109081244, -47287167],
      [87216701, -108905509, -47210977],
    ],
  },
  {
    at: "2028-07-22T02:55Z",
    moon: [
      [-170900, 296568, 125540],
      [-175922, 294090, 123884],
      [-180901, 291541, 122199],
      [-185837, 288922, 120484],
      [-190728, 286233, 118739],
    ],
    sun: [
      [-75359488, 121109211, 52500085],
      [-75633625, 120963652, 52436977],
      [-75907425, 120817557, 52373637],
    ],
  },
  {
    at: "2029-01-14T17:12Z",
    moon: [
      [152742, -330404, -137033],
      [157836, -328790, -135788],
      [162899, -327112, -134517],
      [167930, -325369, -133219],
      [172928, -323562, -131895],
    ],
    sun: [
      [61499147, -122658944, -53170649],
      [61796637, -122534102, -53116523],
      [62093825, -122408661, -53062137],
    ],
  },
  {
    at: "2029-06-12T04:05Z",
    moon: [
      [68128, 352410, 162752],
      [62780, 353242, 162583],
      [57419, 354007, 162383],
      [52048, 354704, 162152],
      [46667, 355333, 161890],
    ],
    sun: [
      [22781615, 137805845, 59735505],
      [22468557, 137850969, 59755050],
      [22155400, 137895481, 59774330],
    ],
  },
  {
    at: "2029-07-11T15:36Z",
    moon: [
      [-117536, 338305, 137914],
      [-122709, 336684, 136678],
      [-127857, 334994, 135413],
      [-132978, 333235, 134121],
      [-138072, 331406, 132801],
    ],
    sun: [
      [-50767709, 131536342, 57017461],
      [-51065780, 131438607, 56975086],
      [-51363625, 131340290, 56932459],
    ],
  },
  {
    at: "2029-12-05T15:02Z",
    moon: [
      [-111315, -311225, -143381],
      [-105750, -313177, -143653],
      [-100158, -315052, -143890],
      [-94542, -316848, -144091],
      [-88902, -318565, -144256],
    ],
    sun: [
      [-41529264, -129784376, -56257232],
      [-41215085, -129866139, -56292655],
      [-40900705, -129947270, -56327805],
    ],
  },
  {
    at: "2030-06-01T06:28Z",
    moon: [
      [142828, 347069, 155368],
      [137911, 348890, 155632],
      [132971, 350650, 155869],
      [128008, 352349, 156080],
      [123022, 353987, 156263],
    ],
    sun: [
      [50094173, 131369967, 56943116],
      [49795473, 131468359, 56985748],
      [49496551, 131566165, 57028127],
    ],
  },
  {
    at: "2030-11-25T06:50Z",
    moon: [
      [-172566, -286393, -128001],
      [-167324, -289122, -128589],
      [-162038, -291778, -129143],
      [-156712, -294360, -129665],
      [-151346, -296867, -130154],
    ],
    sun: [
      [-67251681, -120639124, -52290806],
      [-66959713, -120772181, -52348459],
      [-66667421, -120904653, -52405858],
    ],
  },
];

export const LUNAR_ECLIPSES: LunarEclipse[] = [
  {
    at: "2028-01-12T04:13Z",
    partial: ["2028-01-12T03:44Z", "2028-01-12T04:42Z"],
    total: null,
  },
  {
    at: "2028-07-06T18:19Z",
    partial: ["2028-07-06T17:08Z", "2028-07-06T19:30Z"],
    total: null,
  },
  {
    at: "2028-12-31T16:51Z",
    partial: ["2028-12-31T15:07Z", "2028-12-31T18:36Z"],
    total: ["2028-12-31T16:15Z", "2028-12-31T17:27Z"],
  },
  {
    at: "2029-06-26T03:22Z",
    partial: ["2029-06-26T01:32Z", "2029-06-26T05:12Z"],
    total: ["2029-06-26T02:31Z", "2029-06-26T04:13Z"],
  },
  {
    at: "2029-12-20T22:42Z",
    partial: ["2029-12-20T20:55Z", "2029-12-21T00:28Z"],
    total: ["2029-12-20T22:14Z", "2029-12-20T23:09Z"],
  },
  {
    at: "2030-06-15T18:33Z",
    partial: ["2030-06-15T17:20Z", "2030-06-15T19:45Z"],
    total: null,
  },
];

export const ECLIPSES_REVIEW_BY = "2030-11-30";

const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;
const EARTH_KM = 6378.137;
const SUN_KM = 696_000;
const MOON_KM = 0.2725076 * EARTH_KM;
/** How long before an eclipse it is first mentioned. */
const DAYS_AHEAD = 7;

/** A smooth curve through evenly spaced points: where something is `x` steps after the first. */
function along(points: Vec[], x: number): Vec {
  return [0, 1, 2].map((axis) =>
    points.reduce((sum, p, i) => {
      let w = 1;
      points.forEach((_, j) => {
        if (j !== i) w *= (x - j) / (i - j);
      });
      return sum + w * p[axis];
    }, 0),
  );
}

/** Someone's place on the turning Earth, in km from its middle, and which way is up there. */
function placeOnEarth(where: Coordinates, at: number): { at: Vec; up: Vec } {
  const days = at / DAY_MS + 2440587.5 - 2451545;
  const turned =
    ((280.46061837 + 360.98564736629 * days + where.lng) * Math.PI) / 180;
  const lat = (where.lat * Math.PI) / 180;
  const e2 = 0.00669438;
  const n = EARTH_KM / Math.sqrt(1 - e2 * Math.sin(lat) ** 2);
  const up = [
    Math.cos(lat) * Math.cos(turned),
    Math.cos(lat) * Math.sin(turned),
    Math.sin(lat),
  ];
  return { at: [n * up[0], n * up[1], n * (1 - e2) * up[2]], up };
}

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: Vec) => Math.sqrt(dot(a, a));

/** The share of the Sun's face covered, from 0 to 1, when two discs overlap. */
function shareCovered(sun: number, moon: number, apart: number): number {
  if (apart >= sun + moon) return 0;
  if (apart <= Math.abs(sun - moon))
    return moon >= sun ? 1 : (moon * moon) / (sun * sun);
  const a = Math.acos((apart ** 2 + sun ** 2 - moon ** 2) / (2 * apart * sun));
  const b = Math.acos((apart ** 2 + moon ** 2 - sun ** 2) / (2 * apart * moon));
  const kite =
    0.5 *
    Math.sqrt(
      (sun + moon - apart) *
        (apart + sun - moon) *
        (apart + moon - sun) *
        (apart + sun + moon),
    );
  return (sun * sun * a + moon * moon * b - kite) / (Math.PI * sun * sun);
}

export interface SunCovered {
  start: number;
  most: number;
  end: number;
  /** The largest share of the Sun covered while it is up, from 0 to 1. */
  covered: number;
}

/** What an eclipse of the Sun looks like from here, or null if none of it can be seen. */
export function sunCoveredFrom(
  eclipse: SolarEclipse,
  where: Coordinates,
): SunCovered | null {
  const middle = Date.parse(eclipse.at);
  let start = 0;
  let end = 0;
  let most = 0;
  let covered = 0;
  for (let t = middle - 3 * HOUR_MS; t <= middle + 3 * HOUR_MS; t += 30_000) {
    const here = placeOnEarth(where, t);
    const step = (t - middle) / HOUR_MS + 3;
    const from = (p: Vec) => p.map((v, i) => v - here.at[i]);
    const moon = from(along(eclipse.moon, step / 1.5));
    const sun = from(along(eclipse.sun, step / 3));
    // Below the horizon there is nothing to see; the air lifts the Sun by about half a degree.
    if (dot(sun, here.up) / len(sun) < -0.0145) continue;
    const apart = Math.acos(
      Math.min(1, dot(moon, sun) / (len(moon) * len(sun))),
    );
    const share = shareCovered(
      Math.asin(SUN_KM / len(sun)),
      Math.asin(MOON_KM / len(moon)),
      apart,
    );
    if (share <= 0) continue;
    if (!start) start = t;
    end = t;
    if (share > covered) {
      covered = share;
      most = t;
    }
  }
  return covered >= 0.01 ? { start, most, end, covered } : null;
}

function moonIsUp(where: Coordinates, at: number): boolean {
  const when = new Date(at);
  return equatorialToHorizontal(getMoonPosition(when), where, when).alt > 0.2;
}

export interface EclipseNotice {
  title: string;
  line: string;
  /** How to look safely. Always shown with it. */
  safety: string;
}

/** To the nearest minute. */
const clock = (at: number) =>
  new Date(at + 30_000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

/** "Today", "Tomorrow", "On Monday 2 August". */
function dayWords(at: number, now: Date): string {
  const day = (d: Date) =>
    Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS;
  const left = day(new Date(at)) - day(now);
  if (left <= 0) return "Today";
  if (left === 1) return "Tomorrow";
  // Put together by hand: some phones add a comma after the weekday.
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Date(at).toLocaleDateString("en-GB", options);
  return `On ${part({ weekday: "long" })} ${part({ day: "numeric", month: "long" })}`;
}

const SUN_SAFETY =
  "Never look at the Sun without proper eclipse glasses, even when most of it is covered. Sunglasses are not enough.";
const MOON_SAFETY = "It is safe to look at with nothing but your eyes.";

function sunNotice(
  eclipse: SolarEclipse,
  where: Coordinates | null,
  now: Date,
): EclipseNotice | null {
  const title = "The Moon crosses the Sun";
  const middle = Date.parse(eclipse.at);
  if (!where) {
    if (now.getTime() > middle + 3 * HOUR_MS) return null;
    return {
      title,
      line: `${dayWords(middle, now)} there is an eclipse of the Sun over part of the world. Open Tonight's Sky once, and NOURI can work out whether you will see it.`,
      safety: SUN_SAFETY,
    };
  }
  const seen = sunCoveredFrom(eclipse, where);
  if (!seen || now.getTime() > seen.end) return null;
  const share =
    seen.covered >= 0.9995
      ? "all of the Sun"
      : `about ${Math.min(99, Math.round(seen.covered * 100))}% of the Sun`;
  return {
    title,
    line: `${dayWords(seen.start, now)}, from where you are, it begins at ${clock(seen.start)}. At ${clock(seen.most)} the Moon covers ${share}, and it is over by ${clock(seen.end)}.`,
    safety: SUN_SAFETY,
  };
}

function moonNotice(
  eclipse: LunarEclipse,
  where: Coordinates | null,
  now: Date,
): EclipseNotice | null {
  const [begins, ends] = eclipse.partial.map((t) => Date.parse(t));
  if (now.getTime() > ends) return null;
  let first = begins;
  let last = ends;
  if (where) {
    while (first <= ends && !moonIsUp(where, first)) first += 60_000;
    if (first > ends) return null;
    while (last > first && !moonIsUp(where, last)) last -= 60_000;
  }
  const parts = [
    `${dayWords(first, now)}, ${
      first > begins
        ? `the Moon rises at about ${clock(first)} with the eclipse already under way.`
        : `Earth's shadow starts to cross the Moon at ${clock(begins)}.`
    }`,
  ];
  const total = eclipse.total?.map((t) => Date.parse(t));
  if (total && total[1] > first && total[0] < last) {
    parts.push(
      total[0] < first
        ? `It is all in shadow until ${clock(total[1])}, and can glow a deep red.`
        : `From ${clock(total[0])} to ${clock(total[1])} it is all in shadow, and can glow a deep red.`,
    );
  }
  parts.push(
    last < ends
      ? `The Moon sets at about ${clock(last)}, before it is over.`
      : `It is over by ${clock(ends)}.`,
  );
  return {
    title: "Earth's shadow crosses the Moon",
    line: parts.join(" "),
    safety: MOON_SAFETY,
  };
}

/**
 * The eclipse to mention now: one within the next week that can be seen from here. Null almost all of
 * the time.
 */
export function eclipseNotice(
  where: Coordinates | null,
  now: Date,
): EclipseNotice | null {
  const near = (at: string) => {
    const ahead = Date.parse(at) - now.getTime();
    return ahead > -4 * HOUR_MS && ahead < DAYS_AHEAD * DAY_MS;
  };
  for (const e of SOLAR_ECLIPSES) {
    const notice = near(e.at) ? sunNotice(e, where, now) : null;
    if (notice) return notice;
  }
  for (const e of LUNAR_ECLIPSES) {
    const notice = near(e.at) ? moonNotice(e, where, now) : null;
    if (notice) return notice;
  }
  return null;
}
