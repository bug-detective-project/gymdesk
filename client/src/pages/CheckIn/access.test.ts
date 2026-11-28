import { describe, expect, it } from 'vitest';
import { FACTS } from '../../test/mockApi.ts';
import { GRACE_DAYS, verdictFor } from './access.ts';
import type { Facts } from './types.ts';

const TODAY = '2026-12-03';
const of = (base: unknown, changes: Partial<Facts> = {}) => ({ ...(base as Facts), ...changes });
const verdict = (facts: Facts, today = TODAY) => verdictFor(facts, today);

describe('the answer the check-in screen gives', () => {
  it('gives seven days of grace', () => {
    expect(GRACE_DAYS).toBe(7);
  });

  it('allows an unlimited member paid through today', () => {
    expect(verdict(of(FACTS.marcus, { paidThrough: TODAY, dueOn: '2026-12-04' }))).toMatchObject({ allowed: true, title: 'Monthly Unlimited · paid through Dec 3' });
    expect(verdict(of(FACTS.marcus))).toMatchObject({ allowed: true, title: 'Monthly Unlimited · paid through Dec 31' });
  });

  it('allows on the 7th day after the due day and refuses on the 8th', () => {
    const late = of(FACTS.marcus, { paidThrough: '2026-11-25', dueOn: '2026-11-26' });
    expect(verdict(late, '2026-12-03')).toMatchObject({ allowed: true, title: 'Monthly Unlimited · payment due since Nov 26' });
    expect(verdict(late, '2026-12-04')).toMatchObject({ allowed: false });
    expect(verdict(of(FACTS.hannah))).toEqual({
      allowed: false,
      title: 'Payment overdue since Nov 20 · $49.00',
      detail: 'Monthly Unlimited · 13 days late. Members get 7 days of grace after the due date.',
    });
  });

  it('says how many visits are left after this one', () => {
    expect(verdict(of(FACTS.grace))).toMatchObject({ allowed: true, title: '10-Visit Pack · 3 visits left after this one' });
    expect(verdict(of(FACTS.grace, { visitsLeft: 2 }))).toMatchObject({ title: '10-Visit Pack · 1 visit left after this one' });
    expect(verdict(of(FACTS.grace, { visitsLeft: 1 }))).toMatchObject({ allowed: true, title: '10-Visit Pack · this is the last visit' });
  });

  it('refuses a pack with no visits left', () => {
    expect(verdict(of(FACTS.luis))).toEqual({
      allowed: false,
      title: '10-Visit Pack · no visits left',
      detail: 'The turnstile stays closed until a new pack or a plan is paid.',
    });
  });

  it('tells zero visits apart from no limit', () => {
    expect(verdict(of(FACTS.luis, { visitsLeft: 0 })).allowed).toBe(false);
    expect(verdict(of(FACTS.marcus, { visitsLeft: null })).allowed).toBe(true);
  });

  it('allows a pack with no visits left when the member already came in today', () => {
    expect(verdict(of(FACTS.luis, { visitedToday: true }))).toMatchObject({ allowed: true, title: '10-Visit Pack · already in today' });
  });

  it('refuses a pack after its last valid day', () => {
    expect(verdict(of(FACTS.grace, { packExpiresOn: '2026-12-03' })).allowed).toBe(true);
    expect(verdict(of(FACTS.grace, { packExpiresOn: '2026-12-02' }))).toMatchObject({ allowed: false, title: '10-Visit Pack · valid until Dec 2' });
  });

  it('refuses a frozen member, and allows on the day after the freeze', () => {
    const frozen = of(FACTS.marcus, { frozenFrom: '2026-11-10', frozenUntil: '2027-01-04', paidThrough: '2027-01-17', dueOn: '2027-01-18' });
    expect(verdict(frozen)).toMatchObject({ allowed: false, title: 'Membership frozen until Jan 4' });
    expect(verdict(frozen, '2027-01-05').allowed).toBe(true);
  });

  it('refuses a canceled member after the last paid day, allows on it', () => {
    const canceled = of(FACTS.marcus, { canceledOn: '2026-12-01' });
    expect(verdict(canceled, '2026-12-31').allowed).toBe(true);
    expect(verdict(canceled, '2027-01-01')).toMatchObject({ allowed: false, title: 'Membership canceled · last paid day Dec 31' });
  });
});
