import { expect } from '@playwright/test';
import type { APIRequestContext, Page } from '@playwright/test';

/**
 * What every Gate 2 spec knows about the app: the sample chain of `npm run db:reset` on the QA's
 * day, Thursday 2026-12-03 (GYMDESK_TODAY), and the requests the specs share.
 */
export const TODAY = '2026-12-03';

/** The gyms of the chain, by the id the API gives them. */
export const LOCATIONS = { denver: 1, boulder: 2, fortCollins: 3 } as const;

/** Members of the sample chain a spec names, as the tickets do. */
export const MARCUS = { firstName: 'Marcus', lastName: 'Bell', keyTag: 'TG-204817' } as const;
export const LUIS = { firstName: 'Luis', lastName: 'Herrera' } as const;

export interface Member {
  id: number;
  firstName: string;
  lastName: string;
  keyTag: string;
  locationId: number;
  plan: { id: number; name: string; kind: string };
  status: string;
  visitsLeft: number | null;
  dueOn: string | null;
}

/** Every member, in the order the list asks the server for (by last name unless `query` says otherwise). */
export async function members(request: APIRequestContext, query = ''): Promise<Member[]> {
  const response = await request.get(`/api/members${query}`);
  expect(response.status(), `the list of members ${query}`).toBe(200);
  return ((await response.json()) as { members: Member[] }).members;
}

/** A member of the sample chain by name, read from the API (never a hard-coded id). */
export async function memberNamed(request: APIRequestContext, firstName: string, lastName: string): Promise<Member> {
  const found = (await members(request)).find((member) => member.firstName === firstName && member.lastName === lastName);
  expect(found, `${firstName} ${lastName} is in the sample chain`).toBeTruthy();
  return found!;
}

/** The members whose plan has this name. */
export async function membersOnPlan(request: APIRequestContext, planName: string): Promise<Member[]> {
  return (await members(request)).filter((member) => member.plan.name === planName);
}

/** The profile of a member, as the profile screen loads it. */
export async function profileOf(request: APIRequestContext, id: number): Promise<{ member: Member & { paidThrough: string | null }; plan: { id: number; name: string; kind: string }; nextPayment: { dueOn: string; amountCents: number } | null }> {
  const response = await request.get(`/api/members/${id}`);
  expect(response.status(), `the profile of member ${id}`).toBe(200);
  return response.json();
}

/** Chooses the gym of the desk before the app loads, as the top bar would have saved it. */
export async function chooseLocation(page: Page, location: number | 'all'): Promise<void> {
  await page.addInitScript((saved) => {
    localStorage.setItem('gymdesk.location.v1', JSON.stringify(saved));
  }, location);
}

/**
 * Reads a key tag the way the reader at the turnstile does: the characters within a few
 * milliseconds of each other, then Enter, with the focus out of every field.
 */
export async function scan(page: Page, tag: string): Promise<void> {
  await page.keyboard.type(tag, { delay: 5 });
  await page.keyboard.press('Enter');
}
