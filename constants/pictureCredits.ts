/**
 * Real photographs in NOURI, and who to credit for each. NASA's own images are free to use with
 * credit; ESA/Hubble and ESA/Webb images are CC BY 4.0, credited exactly and marked as cropped.
 * A picture listed here is shown as a photo with its credit; anything not listed is an
 * illustration and is labelled as one.
 */
import type { ExploreArtworkKey } from "@/constants/exploreArtwork";

export interface PictureCredit {
  /** What the picture shows. */
  title: string;
  /** The credit line, exactly as the source gives it. */
  credit: string;
  /** Where it came from, so anyone can find the original. */
  source: string;
  /** "Public domain" for NASA's own images, or the licence. */
  licence: string;
}

export const PHOTO_CREDITS: Partial<Record<ExploreArtworkKey, PictureCredit>> =
  {
    moon: {
      title: "The Moon, from Clementine data (1994)",
      credit: "NASA",
      source: "NASA Image and Video Library, GSFC_20171208_Archive_e001982",
      licence: "Public domain",
    },
  };

/** "Photo: NASA" for a real photograph, or null when the picture is an illustration. */
export function photoCreditLine(key: ExploreArtworkKey): string | null {
  const c = PHOTO_CREDITS[key];
  return c ? `Photo: ${c.credit}` : null;
}

/**
 * The illustrations are rendered for NOURI. Mars, Saturn and Earth are painted with planet maps
 * from Solar System Scope, which ask for this credit.
 */
export const ILLUSTRATION_NOTE =
  "The Milky Way, on the You tab and in Shift, is an illustration by NASA/JPL-Caltech/R. Hurt (SSC/Caltech). Every other picture is an illustration made for NOURI. The planets, including those in Shift, use maps by Solar System Scope (solarsystemscope.com), CC BY 4.0; in the 3D universe, Saturn's rings and Earth's clouds are adapted from theirs. Its stars come from the Yale Bright Star Catalogue and its nearby galaxies from the Local Volume Database (A. B. Pace, 2024).";

/** The Milky Way on the You tab. Nobody can photograph our galaxy from outside, so it is drawn. */
export const MILKY_WAY_CREDIT = "NASA/JPL-Caltech/R. Hurt (SSC/Caltech)";

/** Every credit, for the list on the You tab. */
export function allPictureCredits(): PictureCredit[] {
  return Object.values(PHOTO_CREDITS).filter(
    (c): c is PictureCredit => c !== undefined,
  );
}
