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
