/**
 * What the chain charges. The annual plan is twelve months of the monthly price with the plan's
 * discount, rounded to the cent. Every quote of an annual plan comes from here.
 */
export function annualPriceCents(monthlyCents, discountPercent) {
  return Math.round((12 * monthlyCents * (100 - discountPercent)) / 100);
}
