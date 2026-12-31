/**
 * The black hole journey, the second one in Shift: a film, with its words laid over it.
 *
 * How light bends round the black hole is worked out from Einstein's equations for one that is not
 * turning (scripts/art/black_hole.py). A white hole is allowed by the same equations, run the other
 * way, but nobody has ever seen one, and the words say so.
 */

/** How long assets/video/black-hole.mp4 lasts. */
export const FILM_SECONDS = 38.4;
/** The dark in the middle, after which the light arrives. */
export const LIGHT_AT_SECONDS = 15.9;

export interface FilmLine {
  from: number;
  to: number;
  text: string;
}

export const FILM_LINES: FilmLine[] = [
  { from: 2.6, to: 8.6, text: "Near a black hole, even light bends." },
  { from: 10.4, to: 15.4, text: "Past its edge, nobody can see." },
  {
    from: 19.6,
    to: 27,
    text: "The same maths allows the opposite: a white hole, where everything comes out.",
  },
  {
    from: 28.6,
    to: 36.4,
    text: "Nobody has ever seen one. It is a lovely thing to wonder about.",
  },
];

/** Which line belongs to this moment of the film, or -1 between them. */
export function lineIndexAt(seconds: number): number {
  return FILM_LINES.findIndex((l) => seconds >= l.from && seconds < l.to);
}

export const END_TITLE = "Somewhere new.";
export const END_LINE =
  "How light bends round the black hole is worked out from Einstein's equations. The white hole is only an idea, for now.";

/** After this the music has faded away. */
export const BLACK_HOLE_TRACK_SECONDS = 60;
