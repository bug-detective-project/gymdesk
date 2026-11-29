import type { Member } from '../../types.ts';

/** What the server tells the check-in screen about a member. */
export interface Facts {
  id: number;
  firstName: string;
  lastName: string;
  keyTag: string;
  homeLocationId: number;
  joinedOn: string;
  plan: { id: number; name: string; kind: 'monthly' | 'annual' | 'pack' };
  /** The last paid day of a monthly or annual plan; null for a pack. */
  paidThrough: string | null;
  dueOn: string | null;
  dueCents: number | null;
  /** The visits left, as the members list has them. */
  visitsLeft?: Member['visitsLeft'];
  packExpiresOn: string | null;
  frozenFrom: string | null;
  frozenUntil: string | null;
  canceledOn: string | null;
  visitedToday: boolean;
  visitsLast30Days: number;
  /** The visit of today the member has not left yet, and the gym it is at. */
  openVisitId: number | null;
  openVisitLocationId: number | null;
}

export interface Verdict {
  allowed: boolean;
  title: string;
  detail: string;
}

export interface LatestEvent {
  id: string;
  name: string;
  plan: string;
  kind: 'in' | 'out' | 'denied';
  at: string;
}

/** What is going on at a location today. */
export interface LocationNow {
  present: number;
  capacity: number;
  checkinsToday: number;
  deniedToday: number;
  /** The hour of today with the most check-ins so far, or null before the first one. */
  busiestHour: { hour: number; checkins: number } | null;
  attention: { overdueDeniedToday: number; packsWithOneVisit: number };
  latest: LatestEvent[];
}

export interface Visit {
  id: number;
  memberId: number;
  locationId: number;
  day: string;
  checkedInAt: string;
  checkedOutAt: string | null;
}
