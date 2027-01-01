import type { JournalEntry } from "@/constants/journal";
import type { Note } from "@/constants/notes";

/** One page of the diary: something kept, or something sent. */
export interface Written {
  id: string;
  at: number;
  text: string;
  entry?: JournalEntry;
  note?: Note;
}
