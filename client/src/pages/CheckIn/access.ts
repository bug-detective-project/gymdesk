import { plural } from '../../utils/text.ts';
import { formatMoney, shortDay } from './format.ts';
import type { Facts, Verdict } from './types.ts';

/** How many days after the due day a member still gets in. */
export const GRACE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

const daysBetween = (from: string, to: string): number => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
const allowed = (title: string, detail: string): Verdict => ({ allowed: true, title, detail });
const denied = (title: string, detail: string): Verdict => ({ allowed: false, title, detail });

/** The answer for a pack of visits: coming back on the same day never takes another visit. */
function packVerdict(facts: Facts, today: string): Verdict {
  const { name } = facts.plan;
  if (facts.visitedToday) {
    return allowed(`${name} · already in today`, 'Coming back on the same day does not take another visit.');
  }
  if (facts.packExpiresOn !== null && facts.packExpiresOn < today) {
    return denied(`${name} · valid until ${shortDay(facts.packExpiresOn)}`, 'The turnstile stays closed until a new pack or a plan is paid.');
  }
  const left = facts.visitsLeft ?? 0;
  if (left <= 0) {
    return denied(`${name} · no visits left`, 'The turnstile stays closed until a new pack or a plan is paid.');
  }
  const after = left - 1;
  return allowed(after === 0 ? `${name} · this is the last visit` : `${name} · ${plural(after, 'visit', 'visits')} left after this one`, 'Each check-in uses one visit, once a day.');
}

/** The answer for a monthly or annual plan: paid, in grace, overdue or canceled. */
function duesVerdict(facts: Facts, today: string): Verdict {
  const { name } = facts.plan;
  const paidThrough = facts.paidThrough ?? today;
  const due = facts.dueOn ?? today;
  const late = daysBetween(due, today);
  if (facts.canceledOn !== null) {
    return late >= 0
      ? denied(`Membership canceled · last paid day ${shortDay(paidThrough)}`, 'A canceled membership ends with the last paid day.')
      : allowed(`${name} · canceled, access until ${shortDay(paidThrough)}`, 'The membership ends with the last paid day.');
  }
  const amount = facts.dueCents === null ? '' : ` · ${formatMoney(facts.dueCents)}`;
  if (late > GRACE_DAYS) {
    return denied(`Payment overdue since ${shortDay(due)}${amount}`, `${name} · ${plural(late, 'day', 'days')} late. Members get ${GRACE_DAYS} days of grace after the due date.`);
  }
  if (late >= 0) {
    return allowed(`${name} · payment due since ${shortDay(due)}`, `In grace: ${plural(GRACE_DAYS - late, 'day', 'days')} left to pay${amount.replace(' ·', '')}.`);
  }
  return allowed(`${name} · paid through ${shortDay(paidThrough)}`, 'Unlimited visits.');
}

/** The answer the desk reads for a member today: green or red, and why. */
export function verdictFor(facts: Facts, today: string): Verdict {
  if (facts.frozenFrom !== null && facts.frozenUntil !== null && facts.frozenFrom <= today && today <= facts.frozenUntil) {
    return denied(`Membership frozen until ${shortDay(facts.frozenUntil)}`, 'The turnstile stays closed until the freeze ends.');
  }
  // Members with visits to count are on a pack; the others have unlimited visits.
  return facts.visitsLeft ? packVerdict(facts, today) : duesVerdict(facts, today);
}
