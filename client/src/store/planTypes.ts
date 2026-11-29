// What a plan is to the client. The module of the store that keeps the plans and the screens that
// read them agree on these shapes.

export type PlanKind = 'monthly' | 'annual' | 'pack';

/** A plan as the API answers it. */
export interface PlanItem {
  id: number;
  name: string;
  kind: PlanKind;
  priceCents: number;
  discountPercent: number;
  annualCents: number | null;
  visits: number | null;
  validMonths: number | null;
  description: string;
  archived: boolean;
  members: number;
}

/** What the form of a plan sends. With an id it changes that plan; without one it creates a plan. */
export interface PlanInput {
  id?: number;
  name: string;
  kind: PlanKind;
  priceCents: number;
  discountPercent?: number;
  visits?: number | null;
  validMonths?: number | null;
  description: string;
}

/** Why the server refused: the message, and the fields of the form it points at. */
export interface Refusal {
  message: string;
  fields: Record<string, string>;
}
