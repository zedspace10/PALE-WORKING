/**
 * Falling into one point of a picture. The picture grows about that point while the point itself
 * glides to `to`. Worked out at small steps, so the native driver can run it without React.
 */
export interface Point {
  x: number;
  y: number;
}

export interface ZoomInto {
  input: number[];
  scale: number[];
  x: number[];
  y: number[];
  /** Undoes the scale, for things such as the dot that should stay the same size. */
  same: number[];
  /** How far the point still is from `to`, so the next picture can arrive on top of it. */
  awayX: number[];
  awayY: number[];
}

const STEPS = 32;

export function zoomInto(
  from: number,
  until: number,
  point: Point,
  to: Point,
  centre: Point,
  grow: number,
): ZoomInto {
  const z: ZoomInto = {
    input: [],
    scale: [],
    x: [],
    y: [],
    same: [],
    awayX: [],
    awayY: [],
  };
  for (let i = 0; i <= STEPS; i++) {
    const k = i / STEPS;
    const s = Math.pow(grow, k);
    const glide = k * k * (3 - 2 * k);
    z.input.push(from + (until - from) * k);
    z.scale.push(s);
    // React Native scales about the middle of the view, so the point is put back where it belongs.
    z.x.push(
      point.x + (to.x - point.x) * glide - centre.x - s * (point.x - centre.x),
    );
    z.y.push(
      point.y + (to.y - point.y) * glide - centre.y - s * (point.y - centre.y),
    );
    z.same.push(1 / s);
    z.awayX.push((point.x - to.x) * (1 - glide));
    z.awayY.push((point.y - to.y) * (1 - glide));
  }
  return z;
}
