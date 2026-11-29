import type { Facts, LocationNow, Visit } from '../pages/CheckIn/types.ts';
import { request } from './request.ts';

/** The members a key tag or a piece of a name points at. */
export async function lookupMembers(text: string): Promise<Facts[]> {
  return (await request<{ members: Facts[] }>(`/api/checkins/lookup?q=${encodeURIComponent(text)}`)).members;
}

export function fetchNow(locationId: number): Promise<LocationNow> {
  return request<LocationNow>(`/api/checkins/now?locationId=${locationId}`);
}

/** Lets a member in. `alreadyHere` says the member had not left this gym yet: nobody new came in. */
export function postCheckIn(memberId: number, locationId: number): Promise<{ visit: Visit; visitsLeft: number | null; alreadyHere: boolean }> {
  return request('/api/checkins', { method: 'POST', body: { memberId, locationId } });
}

export async function postCheckOut(visitId: number): Promise<Visit> {
  return (await request<{ visit: Visit }>(`/api/checkins/${visitId}/checkout`, { method: 'POST', body: {} })).visit;
}
