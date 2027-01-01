import type { Note } from "@/constants/notes";

/**
 * What the 3D universe is given as it opens, as text that is safe to place inside a script
 * whatever someone has written in a note.
 */
export function universeStart(
  notes: Note[],
  follow: string | null,
  seen: string[] = [],
): string {
  return JSON.stringify({
    notes: notes.map(({ id, text, sentAt, to }) => ({ id, text, sentAt, to })),
    follow,
    seen,
  })
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
