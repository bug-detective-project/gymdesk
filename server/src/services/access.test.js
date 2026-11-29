import { describe, expect, it } from 'vitest';
import { GRACE_DAYS, accessFor } from './access.js';

const MONTHLY = { name: 'Monthly Unlimited', kind: 'monthly' };
const PACK = { name: '10-Visit Pack', kind: 'pack' };
const TODAY = '2026-12-03';
const member = (fields) => ({ paid_through: null, visits_left: null, pack_expires_on: null, frozen_from: null, frozen_until: null, canceled_on: null, ...fields });
const access = (who, plan, today = TODAY, visitedToday = false) => accessFor(who, plan, { today, visitedToday });

describe('who the turnstile lets in', () => {
  it('gives seven days of grace', () => {
    expect(GRACE_DAYS).toBe(7);
  });

  it('allows an unlimited member paid through today', () => {
    expect(access(member({ paid_through: TODAY }), MONTHLY)).toMatchObject({ allowed: true, reason: 'ok' });
  });

  it('allows on the 7th day after the due day and refuses on the 8th', () => {
    // Paid through Nov 25: due on Nov 26, so Dec 3 is the 7th day late and Dec 4 the 8th.
    const late = member({ paid_through: '2026-11-25' });
    expect(access(late, MONTHLY, '2026-12-03')).toMatchObject({ allowed: true, reason: 'ok' });
    expect(access(late, MONTHLY, '2026-12-04')).toMatchObject({ allowed: false, reason: 'overdue' });
  });

  it('refuses a pack with no visits left', () => {
    expect(access(member({ visits_left: 0, pack_expires_on: '2027-03-20' }), PACK)).toMatchObject({ allowed: false, reason: 'no_visits' });
  });

  it('allows a pack with no visits left when the member already came in today', () => {
    expect(access(member({ visits_left: 0, pack_expires_on: TODAY }), PACK, TODAY, true)).toMatchObject({ allowed: true, reason: 'ok' });
  });

  it('allows a pack with visits left on its last valid day and refuses after it', () => {
    const pack = member({ visits_left: 3, pack_expires_on: TODAY });
    expect(access(pack, PACK)).toMatchObject({ allowed: true });
    expect(access(pack, PACK, '2026-12-04')).toMatchObject({ allowed: false, reason: 'pack_expired' });
  });

  it('refuses a frozen member, and allows on the day after the freeze', () => {
    const frozen = member({ paid_through: '2027-01-17', frozen_from: '2026-11-10', frozen_until: '2027-01-04' });
    expect(access(frozen, MONTHLY)).toMatchObject({ allowed: false, reason: 'frozen' });
    expect(access(frozen, MONTHLY, '2027-01-04')).toMatchObject({ allowed: false, reason: 'frozen' });
    expect(access(frozen, MONTHLY, '2027-01-05')).toMatchObject({ allowed: true });
  });

  it('refuses a canceled member after the last paid day, allows on it', () => {
    const canceled = member({ paid_through: '2026-12-31', canceled_on: '2026-12-01' });
    expect(access(canceled, MONTHLY, '2026-12-31')).toMatchObject({ allowed: true });
    expect(access(canceled, MONTHLY, '2027-01-01')).toMatchObject({ allowed: false, reason: 'canceled' });
  });

  it('says why in words the front desk can read out', () => {
    expect(access(member({ visits_left: 0, pack_expires_on: '2027-03-20' }), PACK).detail).toBe('No visits left on the 10-Visit Pack');
    expect(access(member({ paid_through: '2026-11-19' }), MONTHLY).detail).toBe('Payment overdue since 2026-11-20');
  });
});
