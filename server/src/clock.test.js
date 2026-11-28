import { describe, expect, it } from 'vitest';
import { addDays, addMonths, dayOf, daysBetween, daysInMonth, momentAt, now, today } from './clock.js';

describe('the calendar of the gyms', () => {
  it('reads the fixed day', () => {
    expect(today({ GYMDESK_TODAY: '2026-12-03' })).toBe('2026-12-03');
  });

  it('ignores a fixed day that is not a day', () => {
    expect(today({ GYMDESK_TODAY: 'tomorrow' })).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('gives the day of Denver at 05:00 UTC', () => {
    expect(dayOf(new Date('2026-12-04T05:00:00Z'))).toBe('2026-12-03');
  });

  it('adds days across a month and a year', () => {
    expect(addDays('2026-12-25', 14)).toBe('2027-01-08');
  });

  it('adds a month to the 31st and lands on the last day', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
  });

  it('keeps the day when the month has it', () => {
    expect(addMonths('2026-11-20', 1)).toBe('2026-12-20');
    expect(addMonths('2026-10-12', 6)).toBe('2027-04-12');
  });

  it('adds a year to February 29', () => {
    expect(addMonths('2028-02-29', 12)).toBe('2029-02-28');
  });

  it('counts the days between two days', () => {
    expect(daysBetween('2026-11-20', '2026-12-03')).toBe(13);
    expect(daysBetween('2026-12-03', '2026-11-20')).toBe(-13);
  });

  it('knows how many days a month has', () => {
    expect(daysInMonth('2026-12-03')).toBe(31);
    expect(daysInMonth('2028-02-10')).toBe(29);
  });

  it('gives the moment of a time on the wall clocks of the gyms', () => {
    // Denver is 7 hours behind UTC in December and 6 in June.
    expect(momentAt('2026-12-03', '06:15:00').toISOString()).toBe('2026-12-03T13:15:00.000Z');
    expect(momentAt('2026-06-03', '06:15:00').toISOString()).toBe('2026-06-03T12:15:00.000Z');
  });

  it('gives the fixed day with the time it is now in Denver', () => {
    const moment = now({ GYMDESK_TODAY: '2026-12-03' });
    expect(dayOf(moment)).toBe('2026-12-03');
  });
});
