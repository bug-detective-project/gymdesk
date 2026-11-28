import { describe, expect, it } from 'vitest';
import { daysLate, dueOn, extend, freeze, freezeProblem, isOverdue, statusOf } from './billing.js';

const MONTHLY = { kind: 'monthly' };
const PACK = { kind: 'pack' };
const TODAY = '2026-12-03';
const member = (fields) => ({ paid_through: null, visits_left: null, pack_expires_on: null, frozen_from: null, frozen_until: null, canceled_on: null, ...fields });

describe('dues', () => {
  it('the due day is the day after the last paid day; a pack has none', () => {
    expect(dueOn(member({ paid_through: '2026-11-19' }))).toBe('2026-11-20');
    expect(dueOn(member({ visits_left: 4 }))).toBeNull();
  });

  it('counts 13 days late for a due day of Nov 20 on Dec 3', () => {
    expect(daysLate(member({ paid_through: '2026-11-19' }), TODAY)).toBe(13);
    expect(daysLate(member({ paid_through: '2026-12-31' }), TODAY)).toBe(0);
  });

  it('a payment keeps the day when the month has it', () => {
    expect(extend('2026-11-19', 'monthly')).toBe('2026-12-19');
    expect(extend('2026-12-31', 'monthly')).toBe('2027-01-31');
    expect(extend('2026-11-23', 'annual')).toBe('2027-11-23');
  });

  it('a payment due on the 31st goes through the day before the last day of a shorter month', () => {
    // Paid through Jan 30: due on Jan 31, and one month from Jan 31 is the last day of February.
    expect(extend('2027-01-30', 'monthly')).toBe('2027-02-27');
    // Paid through Jan 31: due on Feb 1, a month that starts and ends with the calendar.
    expect(extend('2027-01-31', 'monthly')).toBe('2027-02-28');
    expect(extend('2027-02-28', 'monthly')).toBe('2027-03-31');
  });

  it('an annual plan that starts on February 29 ends on February 27 of the next year', () => {
    expect(extend('2028-02-28', 'annual')).toBe('2029-02-27');
  });
});

describe('the state of a membership', () => {
  it('is active, in grace or overdue by the days late', () => {
    expect(statusOf(member({ paid_through: '2026-12-31' }), MONTHLY, TODAY)).toBe('active');
    expect(statusOf(member({ paid_through: '2026-11-27' }), MONTHLY, TODAY)).toBe('grace');
    expect(statusOf(member({ paid_through: '2026-11-19' }), MONTHLY, TODAY)).toBe('overdue');
  });

  it('is overdue only after the grace days', () => {
    expect(isOverdue(member({ paid_through: '2026-11-27' }), TODAY)).toBe(false);
    expect(isOverdue(member({ paid_through: '2026-11-19' }), TODAY)).toBe(true);
  });

  it('is frozen during a freeze and canceled once canceled', () => {
    expect(statusOf(member({ paid_through: '2027-01-17', frozen_from: '2026-11-10', frozen_until: '2027-01-04' }), MONTHLY, TODAY)).toBe('frozen');
    expect(statusOf(member({ paid_through: '2026-09-30', canceled_on: '2026-09-24' }), MONTHLY, TODAY)).toBe('canceled');
  });

  it('a pack is active while it has visits and time, and out of visits otherwise', () => {
    expect(statusOf(member({ visits_left: 4, pack_expires_on: '2027-04-12' }), PACK, TODAY)).toBe('active');
    expect(statusOf(member({ visits_left: 0, pack_expires_on: '2027-03-20' }), PACK, TODAY)).toBe('no_visits');
    expect(statusOf(member({ visits_left: 3, pack_expires_on: '2026-11-17' }), PACK, TODAY)).toBe('no_visits');
  });
});

describe('freezing a membership', () => {
  it('freezing 32 days moves the last paid day 32 days', () => {
    expect(freeze(member({ paid_through: '2026-12-31' }), '2026-12-04', '2027-01-04')).toEqual({
      frozen_from: '2026-12-04',
      frozen_until: '2027-01-04',
      paid_through: '2027-02-01',
    });
  });

  it('a freeze that crosses the end of the year counts every day', () => {
    expect(freeze(member({ paid_through: '2026-12-15' }), '2026-12-28', '2027-01-03').paid_through).toBe('2026-12-22');
  });

  it('refuses a freeze shorter than 7 days or longer than 3 months', () => {
    expect(freezeProblem('2026-12-04', '2026-12-09')).toBe('too_short');
    expect(freezeProblem('2026-12-04', '2026-12-10')).toBeUndefined();
    expect(freezeProblem('2026-12-04', '2027-03-04')).toBeUndefined();
    expect(freezeProblem('2026-12-04', '2027-03-05')).toBe('too_long');
    expect(freezeProblem('2026-12-10', '2026-12-04')).toBe('too_short');
  });
});
