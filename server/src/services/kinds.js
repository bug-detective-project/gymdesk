// What a plan can be.
export const KINDS = ['monthly', 'annual', 'pack'];

const SYNONYMS = { yearly: 'annual' };

// The kind as the database keeps it, or null when the text is not one of the three.
export function normalizeKind(text) {
  if (typeof text !== 'string') {
    return null;
  }
  const folded = text.trim().toLowerCase();
  const kind = SYNONYMS[folded] ?? folded;
  return KINDS.includes(kind) ? kind : null;
}
