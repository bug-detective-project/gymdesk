import { describe, expect, it } from 'vitest';
import { KINDS, normalizeKind } from './kinds.js';

describe('the kind of a plan', () => {
  it('accepts the three kinds', () => {
    expect(KINDS).toEqual(['monthly', 'annual', 'pack']);
    expect(KINDS.map(normalizeKind)).toEqual(KINDS);
  });

  it('folds case and spaces', () => {
    expect(normalizeKind('Annual')).toBe('annual');
    expect(normalizeKind(' ANNUAL ')).toBe('annual');
    expect(normalizeKind('Pack')).toBe('pack');
  });

  it('reads yearly as annual', () => {
    expect(normalizeKind('yearly')).toBe('annual');
    expect(normalizeKind('Yearly ')).toBe('annual');
  });

  it('gives null for anything else', () => {
    expect(normalizeKind('weekly')).toBeNull();
    expect(normalizeKind('')).toBeNull();
    expect(normalizeKind(undefined)).toBeNull();
    expect(normalizeKind(12)).toBeNull();
  });
});
