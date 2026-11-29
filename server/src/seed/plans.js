/** The gyms of the chain, in the order of their ids. */
export const LOCATIONS = [
  { key: 'denver', name: 'Denver LoDo', capacity: 120 },
  { key: 'boulder', name: 'Boulder', capacity: 90 },
  { key: 'fortCollins', name: 'Fort Collins', capacity: 80 },
];

/**
 * What the chain sells, and the older plans some members still have. An annual plan keeps its
 * monthly price and its discount; the yearly amount is always computed from the two.
 */
export const PLANS = [
  { key: 'monthly', name: 'Monthly Unlimited', kind: 'monthly', priceCents: 4900, description: 'Unlimited visits, charged once a month.' },
  { key: 'annual', name: 'Annual Unlimited', kind: 'annual', priceCents: 4900, discountPercent: 15, description: '12 months at the monthly price with 15% off, paid at once.' },
  { key: 'student', name: 'Student Monthly', kind: 'monthly', priceCents: 3500, description: 'Unlimited visits with a valid student ID, checked each semester.' },
  { key: 'pack', name: '10-Visit Pack', kind: 'pack', priceCents: 13000, visits: 10, validMonths: 6, description: 'Each check-in uses one visit. Valid for 6 months after the purchase.' },
  { key: 'dayPass', name: 'Day Pass', kind: 'pack', priceCents: 1800, visits: 1, description: 'One visit on the day it is sold.' },
  { key: 'foundersMonthly', name: 'Founders Monthly', kind: 'monthly', priceCents: 2900, archivedOn: '2022-12-31', description: 'Sold until 2022. The members who have it keep it; it cannot be sold.' },
  { key: 'foundersAnnual', name: 'Founders Annual', kind: 'Annual', priceCents: 2900, discountPercent: 15, archivedOn: '2022-12-31', description: 'The yearly plan of the first members, sold until 2022.' },
  { key: 'corporateAnnual', name: 'Corporate Annual', kind: 'yearly', priceCents: 4500, discountPercent: 15, archivedOn: '2024-06-30', description: 'Sold through employers until the middle of 2024.' },
  { key: 'familyAnnual', name: 'Family Annual', kind: 'ANNUAL ', priceCents: 7900, discountPercent: 15, archivedOn: '2025-01-31', description: 'One yearly plan for a household of up to four, sold until January 2025.' },
];
