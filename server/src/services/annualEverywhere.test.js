import { describe, expect, it } from 'vitest';
import { useApi } from '../test/api.js';
import { changePlan, firstPayment, renewal } from './pricing.js';

const MONTHLY = { id: 1, name: 'Monthly Unlimited', kind: 'monthly', price_cents: 4900, discount_percent: 0, visits: null, valid_months: null };
const ANNUAL = { id: 2, name: 'Annual Unlimited', kind: 'annual', price_cents: 4900, discount_percent: 15, visits: null, valid_months: null };
const TODAY = '2026-12-03';
const TWELVE_MONTHS_WITH_15_OFF = [
  { label: '12 months', unitCents: 4900, cents: 58800 },
  { label: 'Annual discount (15%)', cents: -8820 },
];

describe('the annual plan costs the same wherever it is quoted', () => {
  const api = useApi({ database: true });

  it('signing up, changing plan and renewing price the twelve months with the discount on all of them', () => {
    expect(firstPayment(ANNUAL, TODAY).lines).toEqual(TWELVE_MONTHS_WITH_15_OFF);
    expect(changePlan({ paid_through: '2026-11-19', visits_left: null }, MONTHLY, ANNUAL, TODAY)).toMatchObject({ lines: TWELVE_MONTHS_WITH_15_OFF, dueCents: 49980 });
    expect(renewal({ paid_through: '2026-11-23' }, ANNUAL)).toEqual({ lines: TWELVE_MONTHS_WITH_15_OFF, dueCents: 49980, paidThrough: '2027-11-23' });
  });

  it('changing to annual on Dec 3 with December paid credits 4584 and charges 45396', () => {
    const quote = changePlan({ paid_through: '2026-12-31', visits_left: null }, MONTHLY, ANNUAL, TODAY);
    expect(quote.lines).toEqual([...TWELVE_MONTHS_WITH_15_OFF, { label: 'Credit for the days already paid', cents: -4584 }]);
    expect(quote).toMatchObject({ dueCents: 45396, paidThrough: '2027-12-02' });
  });

  it('the three quotes of the API agree: 49980', async () => {
    const hannah = await api.member('Hannah', 'Kim');
    const chloe = await api.member('Chloé', 'Martin');
    const signup = await api.get('/api/members/quote?planId=2');
    const change = await api.get(`/api/members/${hannah.id}/plan-quote?planId=2`);
    const again = await api.get(`/api/payments/renewal-quote?memberId=${chloe.id}`);
    expect([signup.body.dueCents, change.body.dueCents, again.body.dueCents]).toEqual([49980, 49980, 49980]);
  });

  it('Marcus pays 45396 to change to annual, and Chloé 49980 to renew it', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const changed = await api.post(`/api/members/${marcus.id}/plan`, { planId: 2, method: 'card' });
    expect(changed.body.payment).toMatchObject({ amountCents: 45396 });
    const chloe = await api.member('Chloé', 'Martin');
    const renewed = await api.post('/api/payments', { memberId: chloe.id, dueOn: '2026-11-24', method: 'card', paidOn: '2026-12-03' });
    expect(renewed.body.payment).toMatchObject({ amountCents: 49980, ref: 'Nov 2026 to Nov 2027' });
  });

  it('the dues of Billing ask Chloé for the annual price', async () => {
    const { body } = await api.get('/api/billing/dues?locationId=1&status=overdue');
    expect(body.dues.find((due) => due.name === 'Chloé Martin')).toMatchObject({ plan: 'Annual Unlimited', amountCents: 49980 });
  });
});
