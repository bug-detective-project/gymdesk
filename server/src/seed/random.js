/**
 * A small generator of repeatable numbers (mulberry32): the same seed always gives the same
 * sample chain. Not for anything that must be unpredictable.
 */
export function createRandom(seed) {
  // Seeds that are neighbors (one per member) must not give sequences that look alike.
  let state = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    /** A whole number from `min` to `max`, both included. */
    between: (min, max) => min + Math.floor(next() * (max - min + 1)),
    /** One item of a list. */
    pick: (list) => list[Math.floor(next() * list.length)],
  };
}
