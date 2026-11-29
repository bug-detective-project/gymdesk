import { useEffect } from 'react';

/** A key tag is at least this long ("TG-204817"). */
const SHORTEST_TAG = 6;
/** A reader types its characters within a few milliseconds of each other; a person does not. */
const SLOWEST_GAP_MS = 80;

const typesText = (target: EventTarget | null): boolean =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || (target instanceof HTMLElement && target.isContentEditable);

/**
 * Listens to the key tag reader, which behaves like a keyboard: it types the tag fast and ends
 * with Enter. `onScan` gets each tag read while the focus is not in a field of a form, once
 * `enabled` (the screen has what it needs to answer).
 */
export function useScanner(onScan: (tag: string) => void, enabled = true): void {
  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    let typed = '';
    let lastKeyAt = 0;
    const onKey = (event: KeyboardEvent) => {
      if (typesText(event.target)) {
        return;
      }
      const now = performance.now();
      if (now - lastKeyAt > SLOWEST_GAP_MS) {
        typed = '';
      }
      lastKeyAt = now;
      if (event.key === 'Enter') {
        const tag = typed;
        typed = '';
        if (tag.length >= SHORTEST_TAG) {
          event.preventDefault();
          onScan(tag);
        }
        return;
      }
      if (event.key.length === 1) {
        typed += event.key;
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // Registered once, when the reader can be answered: a new listener on every render would drop keys.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);
}
