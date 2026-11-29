import { describe, expect, it } from 'vitest';
import { hourRange, plural, stayText } from './text.ts';

describe('the words the screens share', () => {
  it('counts one thing and many things', () => {
    expect(plural(1, 'visit', 'visits')).toBe('1 visit');
    expect(plural(0, 'visit', 'visits')).toBe('0 visits');
    expect(plural(13, 'day', 'days')).toBe('13 days');
  });

  it('names an hour as the range it covers', () => {
    expect(hourRange(6)).toBe('6 to 7 AM');
    expect(hourRange(11)).toBe('11 AM to 12 PM');
    expect(hourRange(12)).toBe('12 to 1 PM');
    expect(hourRange(17)).toBe('5 to 6 PM');
  });

  it('writes how long a visit lasted', () => {
    expect(stayText(52)).toBe('52 min');
    expect(stayText(68)).toBe('1 h 08 min');
    expect(stayText(120)).toBe('2 h 00 min');
  });
});
