const LARGEST = 2147483647;

/** The id a request names, as a number, or undefined when it cannot be the id of a row. */
export function idOf(value) {
  const id = typeof value === 'number' ? value : typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
  return Number.isInteger(id) && id >= 1 && id <= LARGEST ? id : undefined;
}
