/** Told whenever a note is sent or let go, so the universe can be ready with it before it is opened. */
const listeners = new Set<() => void>();

export function onNotesChanged(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notesChanged(): void {
  listeners.forEach((listener) => listener());
}
