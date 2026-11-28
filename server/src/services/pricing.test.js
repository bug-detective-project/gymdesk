import { describe, expect, it } from 'vitest';
import { annualPriceCents } from './pricing.js';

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
