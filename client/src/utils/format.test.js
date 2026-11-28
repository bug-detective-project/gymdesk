import { describe, expect, it } from 'vitest';
import { formatDay, formatDayTime, formatLongDay, formatMoney, formatTime } from './format';
import { formatMoney as formatSigned } from './money.ts';

describe('how the screens write money and dates', () => {
  it('formats cents as dollars', () => {
    expect([0, 5, 4900, 49980, 1841260].map(formatMoney)).toEqual(['$0.00', '$0.05', '$49.00', '$499.80', '$18,412.60']);
    expect([0, 5, 4900, 49980, 1841260].map(formatSigned)).toEqual(['$0.00', '$0.05', '$49.00', '$499.80', '$18,412.60']);
  });

  it('formats a negative amount with a minus sign', () => {
    expect(formatSigned(-8820)).toBe('−$88.20');
    expect(formatSigned(-4584)).toBe('−$45.84');
  });

  it('formats a day and a time', () => {
    expect(formatDay('2026-12-03')).toBe('Dec 3, 2026');
    expect(formatDay('2027-01-01')).toBe('Jan 1, 2027');
    expect(formatLongDay('2026-12-03')).toBe('Thursday, December 3, 2026');
    // 00:42 UTC on December 4 is 5:42 PM of December 3 in Denver.
    expect(formatTime('2026-12-04T00:42:00.000Z')).toBe('5:42 PM');
    expect(formatDayTime('2026-12-04T00:42:00.000Z')).toBe('Dec 3, 5:42 PM');
  });
});
