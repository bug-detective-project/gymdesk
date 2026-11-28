import { describe, expect, it } from 'vitest';
import { annualPriceCents, changePlan, firstPayment, renewal } from './pricing.js';

const MONTHLY = { id: 1, name: 'Monthly Unlimited', kind: 'monthly', price_cents: 4900, discount_percent: 0, visits: null, valid_months: null };
const ANNUAL = { id: 2, name: 'Annual Unlimited', kind: 'annual', price_cents: 4900, discount_percent: 15, visits: null, valid_months: null };
const PACK = { id: 4, name: '10-Visit Pack', kind: 'pack', price_cents: 13000, discount_percent: 0, visits: 10, valid_months: 6 };
const DAY_PASS = { id: 5, name: 'Day Pass', kind: 'pack', price_cents: 1800, discount_percent: 0, visits: 1, valid_months: null };
const TODAY = '2026-12-03';

describe('the price of a plan', () => {
  it('prices the annual plan at 12 months with 15% off: 49980', () => {
    expect(annualPriceCents(4900, 15)).toBe(49980);
  });

  it('rounds the annual price to the cent', () => {
    // 12 × 3333 × 0.85 = 33996.6
    expect(annualPriceCents(3333, 15)).toBe(33997);
    expect(annualPriceCents(4900, 0)).toBe(58800);
  });
});

describe('the first payment of a new member', () => {
  it('the annual plan shows the twelve months, the discount, and runs through one year minus one day', () => {
    expect(firstPayment(ANNUAL, TODAY)).toEqual({
      lines: [
        { label: '12 months', unitCents: 4900, cents: 58800 },
        { label: 'Annual discount (15%)', cents: -8820 },
      ],
      dueCents: 49980,
      paidThrough: '2027-12-02',
      visits: null,
      packExpiresOn: null,
    });
  });

  it('the monthly plan is one month, through the day before the same day of the next month', () => {
    expect(firstPayment(MONTHLY, TODAY)).toMatchObject({ dueCents: 4900, paidThrough: '2027-01-02', visits: null });
  });

  it('a pack gives its visits and expires after its months', () => {
    expect(firstPayment(PACK, '2026-10-12')).toMatchObject({ dueCents: 13000, paidThrough: null, visits: 10, packExpiresOn: '2027-04-12' });
  });

  it('a day pass is one visit, valid on the day', () => {
    expect(firstPayment(DAY_PASS, TODAY)).toMatchObject({ dueCents: 1800, visits: 1, packExpiresOn: TODAY });
  });
});

describe('changing plans', () => {
  const marcus = { paid_through: '2026-12-31', visits_left: null };

  it('changing to annual on Dec 3 credits the paid days: 4584, due 45396', () => {
    const quote = changePlan(marcus, MONTHLY, ANNUAL, TODAY);
    expect(quote.lines).toEqual([
      { label: '12 months', unitCents: 4900, cents: 58800 },
      { label: 'Annual discount (15%)', cents: -8820 },
      { label: 'Credit for the days already paid', cents: -4584 },
    ]);
    expect(quote).toMatchObject({ dueCents: 45396, paidThrough: '2027-12-02' });
  });

  it('gives no credit when the paid days are over', () => {
    const quote = changePlan({ paid_through: '2026-11-19', visits_left: null }, MONTHLY, ANNUAL, TODAY);
    expect(quote.lines).toHaveLength(2);
    expect(quote.dueCents).toBe(49980);
  });

  it('the credit never makes the amount negative', () => {
    const quote = changePlan(marcus, MONTHLY, DAY_PASS, TODAY);
    expect(quote.dueCents).toBe(0);
  });
});

describe('renewing', () => {
  it('the renewal of an annual plan due on Nov 24 runs through Nov 23 of the next year', () => {
    expect(renewal({ paid_through: '2026-11-23' }, ANNUAL)).toEqual({
      lines: [
        { label: '12 months', unitCents: 4900, cents: 58800 },
        { label: 'Annual discount (15%)', cents: -8820 },
      ],
      dueCents: 49980,
      paidThrough: '2027-11-23',
    });
  });

  it('a monthly payment is one more month', () => {
    expect(renewal({ paid_through: '2026-11-19' }, MONTHLY)).toMatchObject({ dueCents: 4900, paidThrough: '2026-12-19' });
  });
});
