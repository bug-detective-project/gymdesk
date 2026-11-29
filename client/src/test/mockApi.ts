import { vi } from 'vitest';

/** The day every client test calls today: the Thursday of the mocks. */
export const TODAY = '2026-12-03';

export const LOCATIONS = [
  { id: 1, name: 'Denver LoDo', capacity: 120 },
  { id: 2, name: 'Boulder', capacity: 90 },
  { id: 3, name: 'Fort Collins', capacity: 80 },
];

export interface MockRequest {
  method: string;
  path: string;
  query: URLSearchParams;
  body: unknown;
}

/** What a mocked route answers: a body (sent as 200), or a function that gives a body or a whole Response. */
export type MockRoute = unknown | ((request: MockRequest) => unknown);

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

/** An answer of the API that is not a success, as the server writes it. */
export const refusal = (status: number, error: string, extra: { fields?: Record<string, string>; reason?: string } = {}) => json({ error, ...extra }, status);

/**
 * Replaces fetch with the routes given, keyed "METHOD /path" (the query is left out of the key; a
 * key may end in * to match what follows). A request to anything else gets 404, as the server
 * gives. Every request is recorded in `calls`.
 */
export function mockApi(routes: Record<string, MockRoute> = {}) {
  const calls: MockRequest[] = [];
  const find = (key: string): MockRoute | undefined => {
    if (key in routes) {
      return routes[key];
    }
    const pattern = Object.keys(routes).find((candidate) => candidate.endsWith('*') && key.startsWith(candidate.slice(0, -1)));
    return pattern === undefined ? undefined : routes[pattern];
  };
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = new URL(String(input), 'http://localhost');
    const request: MockRequest = {
      method: (init?.method ?? 'GET').toUpperCase(),
      path: url.pathname,
      query: url.searchParams,
      body: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined,
    };
    calls.push(request);
    const route = find(`${request.method} ${request.path}`);
    if (route === undefined) {
      return refusal(404, 'Not found');
    }
    const answer = typeof route === 'function' ? await (route as (request: MockRequest) => unknown)(request) : route;
    return answer instanceof Response ? answer : json(answer);
  });
  vi.stubGlobal('fetch', fetchMock);
  return { calls, sent: (key: string) => calls.filter((call) => `${call.method} ${call.path}` === key) };
}

const plan = (id: number, name: string, kind: string, priceCents: number, extra: Record<string, unknown> = {}) => ({
  id,
  name,
  kind,
  priceCents,
  discountPercent: 0,
  annualCents: null,
  visits: null,
  validMonths: null,
  description: `${name}, as the desk describes it.`,
  archived: false,
  members: 0,
  ...extra,
});

/** The plans of the sample chain: five on sale and two of the archived ones. */
export const PLANS = [
  plan(1, 'Monthly Unlimited', 'monthly', 4900, { members: 33, description: 'Unlimited visits, charged once a month.' }),
  plan(2, 'Annual Unlimited', 'annual', 4900, { discountPercent: 15, annualCents: 49980, members: 13 }),
  plan(3, 'Student Monthly', 'monthly', 3500, { members: 11 }),
  plan(4, '10-Visit Pack', 'pack', 13000, { visits: 10, validMonths: 6, members: 10 }),
  plan(5, 'Day Pass', 'pack', 1800, { visits: 1, members: 3 }),
  plan(6, 'Founders Monthly', 'monthly', 2900, { archived: true, members: 3 }),
  plan(7, 'Founders Annual', 'annual', 2900, { discountPercent: 15, annualCents: 29580, archived: true, members: 2 }),
];

export const ANNUAL_QUOTE = {
  lines: [
    { label: '12 months', unitCents: 4900, cents: 58800 },
    { label: 'Annual discount (15%)', cents: -8820 },
  ],
  dueCents: 49980,
  paidThrough: '2027-12-02',
  visits: null,
  packExpiresOn: null,
};

export const MONTHLY_QUOTE = { lines: [{ label: 'Monthly Unlimited', cents: 4900 }], dueCents: 4900, paidThrough: '2027-01-02', visits: null, packExpiresOn: null };

const due = (memberId: number, name: string, plan: string, ref: string, dueOn: string, status: string, daysLate: number, amountCents: number, paid: Record<string, unknown> = {}) => ({
  key: `${memberId}-${dueOn}`,
  memberId,
  name,
  plan,
  ref,
  dueOn,
  status,
  daysLate,
  amountCents,
  paidOn: null,
  method: null,
  ...paid,
});

/** Some dues of Denver LoDo in December: late, to come and paid. */
export const DUES = [
  due(4, 'Hannah Kim', 'Monthly Unlimited', 'November', '2026-11-20', 'overdue', 13, 4900),
  due(6, 'Chloé Martin', 'Annual Unlimited', 'Nov 2026 to Nov 2027', '2026-11-24', 'overdue', 9, 49980),
  due(5, 'Owen Park', 'Monthly Unlimited', 'November', '2026-11-28', 'grace', 5, 4900),
  due(27, 'Noah Fischer', 'Monthly Unlimited', 'December', '2026-12-18', 'due', 0, 4900),
  due(1, 'Marcus Bell', 'Monthly Unlimited', 'December', '2026-12-01', 'paid', 0, 4900, { key: 'paid-1', paidOn: '2026-12-01', method: 'card' }),
];

export const BILLING_SUMMARY = { month: '2026-12', collectedCents: 1841260, payments: 376, dueCents: 210700, dueMembers: 43, overdueCents: 63700, overdueMembers: 13, renewals: 9 };

export const CHLOE_RENEWAL = {
  memberId: 6,
  name: 'Chloé Martin',
  plan: 'Annual Unlimited',
  kind: 'annual',
  dueOn: '2026-11-24',
  lines: ANNUAL_QUOTE.lines,
  dueCents: 49980,
  paidThrough: '2027-11-23',
  visits: null,
  packExpiresOn: null,
};

const member = (id: number, firstName: string, lastName: string, planId: number, extra: Record<string, unknown> = {}) => {
  const found = PLANS.find((item) => item.id === planId)!;
  return {
    id,
    firstName,
    lastName,
    email: `${firstName}.${lastName}@example.com`.toLowerCase().replaceAll(' ', ''),
    keyTag: `TG-${300000 + id}`,
    locationId: 1,
    plan: { id: found.id, name: found.name, kind: found.kind },
    status: 'active',
    daysLate: 0,
    visitsLeft: null,
    lastVisit: '2026-12-02T01:05:00.000Z',
    dueOn: '2026-12-20',
    ...extra,
  };
};

/** Members of the sample chain, in the order the server sends them (by family name, as a person would file them). */
export const MEMBERS = [
  member(16, 'Inés', 'Álvarez', 3),
  member(1, 'Marcus', 'Bell', 1, { keyTag: 'TG-204817', dueOn: '2027-01-01', lastVisit: '2026-12-03T00:42:00.000Z' }),
  member(12, 'Zoë', 'Castellanos', 2, { dueOn: '2027-03-02' }),
  member(9, 'Sofia', 'de la Cruz', 1, { status: 'frozen', locationId: 2, lastVisit: '2026-11-10T01:00:00.000Z' }),
  member(3, 'Luis', 'Herrera', 4, { status: 'no_visits', visitsLeft: 0, dueOn: null }),
  member(4, 'Hannah', 'Kim', 1, { status: 'overdue', daysLate: 13, dueOn: '2026-11-20' }),
  member(13, 'Liam', 'O\'Brien', 1, { locationId: 3 }),
  member(2, 'Grace', 'Okafor', 4, { visitsLeft: 4, dueOn: null, locationId: 2 }),
  member(5, 'Owen', 'Park', 1, { status: 'grace', daysLate: 5, dueOn: '2026-11-28' }),
  member(14, 'Ángel', 'Ramírez', 2, { locationId: 2, dueOn: '2027-08-14' }),
  member(10, 'Anna', 'van der Berg', 2, { status: 'canceled', locationId: 2, lastVisit: null }),
  member(11, 'Dmitri', 'Volkov', 5, { visitsLeft: 0, dueOn: null }),
];

/** `count` more members, all active on the monthly plan, after the ones above. */
export const moreMembers = (count: number) => Array.from({ length: count }, (_item, index) => member(100 + index, 'Member', `Number ${String(index + 1).padStart(2, '0')}`, 1));

export const MARCUS_PROFILE = {
  member: {
    ...MEMBERS[1],
    phone: '(303) 555-0142',
    birthday: '1991-06-02',
    joinedOn: '2023-03-14',
    paidThrough: '2026-12-31',
    packExpiresOn: null,
    frozenFrom: null,
    frozenUntil: null,
    canceledOn: null,
    emergencyContact: 'Dana Bell · (303) 555-0177',
  },
  plan: PLANS[0],
  payments: [
    { id: 3, ref: 'December', dueOn: '2026-12-01', paidOn: '2026-12-01', method: 'card', amountCents: 4900 },
    { id: 2, ref: 'November', dueOn: '2026-11-01', paidOn: '2026-11-03', method: 'cash', amountCents: 4900 },
  ],
  nextPayment: { dueOn: '2027-01-01', amountCents: 4900 },
  visits: [
    { id: 90, day: '2026-12-02', location: 'Denver LoDo', checkedInAt: '2026-12-03T01:05:00.000Z', checkedOutAt: '2026-12-03T02:20:00.000Z' },
    { id: 80, day: '2026-11-30', location: 'Boulder', checkedInAt: '2026-11-30T16:10:00.000Z', checkedOutAt: '2026-11-30T17:02:00.000Z' },
  ],
  visitsLast30Days: 14,
  visitsThisYear: 162,
};

export const CHANGE_QUOTE = {
  lines: [...ANNUAL_QUOTE.lines, { label: 'Credit for the days already paid', cents: -4584 }],
  dueCents: 45396,
  paidThrough: '2027-12-02',
  visits: null,
  packExpiresOn: null,
};

export const REPORT = {
  from: '2026-11-27',
  to: '2026-12-03',
  visits: 4318,
  members: 1092,
  busiestHour: { hour: 6, checkins: 412 },
  averageStayMinutes: 68,
  byDay: [598, 471, 389, 742, 705, 688, 725].map((visits, index) => ({ day: ['2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'][index], visits })),
  byLocation: [
    { locationId: 1, name: 'Denver LoDo', visits: 1904, members: 468 },
    { locationId: 2, name: 'Boulder', visits: 1377, members: 352 },
    { locationId: 3, name: 'Fort Collins', visits: 1037, members: 291 },
  ],
  byHour: Array.from({ length: 16 }, (_item, index) => ({ hour: 5 + index, checkins: index === 1 ? 412 : 40 + index * 7 })),
};

const facts = (id: number, firstName: string, lastName: string, planId: number, extra: Record<string, unknown> = {}) => {
  const found = PLANS.find((item) => item.id === planId)!;
  return {
    id,
    firstName,
    lastName,
    keyTag: `TG-${300000 + id}`,
    homeLocationId: 1,
    joinedOn: '2024-05-10',
    plan: { id: found.id, name: found.name, kind: found.kind },
    paidThrough: '2026-12-31',
    dueOn: '2027-01-01',
    dueCents: found.priceCents,
    visitsLeft: null,
    packExpiresOn: null,
    frozenFrom: null,
    frozenUntil: null,
    canceledOn: null,
    visitedToday: false,
    visitsLast30Days: 9,
    openVisitId: null,
    openVisitLocationId: null,
    ...extra,
  };
};
const pack = { paidThrough: null, dueOn: null, dueCents: null, packExpiresOn: '2027-04-12' };

/** What the check-in screen is told about the members of the mocks. */
export const FACTS = {
  marcus: facts(1, 'Marcus', 'Bell', 1, { keyTag: 'TG-204817', joinedOn: '2023-03-14', visitsLast30Days: 14 }),
  grace: facts(2, 'Grace', 'Okafor', 4, { ...pack, visitsLeft: 4, homeLocationId: 2 }),
  luis: facts(3, 'Luis', 'Herrera', 4, { ...pack, visitsLeft: 0, packExpiresOn: '2027-03-20' }),
  hannah: facts(4, 'Hannah', 'Kim', 1, { paidThrough: '2026-11-19', dueOn: '2026-11-20' }),
  owen: facts(5, 'Owen', 'Park', 1, { paidThrough: '2026-11-27', dueOn: '2026-11-28' }),
};

export const NOW = {
  present: 37,
  capacity: 120,
  checkinsToday: 214,
  deniedToday: 9,
  busiestHour: { hour: 6, checkins: 41 },
  attention: { overdueDeniedToday: 4, packsWithOneVisit: 2 },
  latest: [
    { id: 'in-1', name: 'Zoë Castellanos', plan: 'Annual Unlimited', kind: 'in', at: '2026-12-04T00:39:00.000Z' },
    { id: 'denied-7', name: 'Luis Herrera', plan: '10-Visit Pack', kind: 'denied', at: '2026-12-04T00:31:00.000Z' },
    { id: 'out-3', name: 'Avery Collins', plan: 'Student Monthly', kind: 'out', at: '2026-12-04T00:28:00.000Z' },
  ],
};
