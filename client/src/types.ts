// The shapes the API answers with. Written when the first screens moved to TypeScript.

export interface Plan {
  id?: number;
  name?: string;
  kind?: string;
  priceCents?: number;
  discountPercent?: number;
  annualCents?: number | null;
  visits?: number | null;
  validMonths?: number | null;
  description?: string;
  archived?: boolean;
  members?: number;
}

export interface Member {
  id?: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  keyTag?: string;
  locationId?: number;
  plan?: any;
  status?: string;
  daysLate?: number;
  visitsLeft?: any;
  lastVisit?: string | null;
  dueOn?: string | null;
  phone?: string | null;
  birthday?: string | null;
  joinedOn?: string;
  paidThrough?: string | null;
  packExpiresOn?: string | null;
  frozenFrom?: string | null;
  frozenUntil?: string | null;
  canceledOn?: string | null;
  emergencyContact?: string | null;
}

export interface Location {
  id: number;
  name: string;
  capacity: number;
}
