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
