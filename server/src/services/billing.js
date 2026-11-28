import { addDays, addMonths, daysBetween } from '../clock.js';
import { GRACE_DAYS } from './access.js';

// The day the next payment is due. A pack has no dues.
export function dueOn(member) {
  return member.paid_through ? addDays(member.paid_through, 1) : null;
}

// How many days the payment is late today (0 when it is not late).
export function daysLate(member, today) {
  const due = dueOn(member);
  return due ? Math.max(0, daysBetween(due, today)) : 0;
}

export function isOverdue(member, today) {
  return daysLate(member, today) > GRACE_DAYS;
}

// active | grace | overdue | frozen | canceled | no_visits
export function statusOf(member, plan, today) {
  if (member.canceled_on) {
    return 'canceled';
  }
  if (member.frozen_from && member.frozen_from <= today && today <= member.frozen_until) {
    return 'frozen';
  }
  if (plan.kind === 'pack') {
    return member.visits_left > 0 && member.pack_expires_on >= today ? 'active' : 'no_visits';
  }
  const late = daysLate(member, today);
  if (late === 0) {
    return 'active';
  }
  return late > GRACE_DAYS ? 'overdue' : 'grace';
}

// The last paid day after one more payment: a month (or a year) counted from the due day.
export function extend(paidThrough, kind) {
  const due = addDays(paidThrough, 1);
  return addDays(addMonths(due, kind === 'annual' ? 12 : 1), -1);
}

// A freeze lasts from 7 days to 3 months, both days included.
export function freezeProblem(from, until) {
  const days = daysBetween(from, until) + 1;
  if (days < 7) {
    return 'too_short';
  }
  if (until > addMonths(from, 3)) {
    return 'too_long';
  }
  return undefined;
}

// What changes in a member that is frozen: the last paid day moves by the days frozen.
export function freeze(member, from, until) {
  const days = daysBetween(from, until) + 1;
  return { frozen_from: from, frozen_until: until, paid_through: addDays(member.paid_through, days) };
}

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' });
const SHORT_MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const noon = (day) => new Date(`${day}T12:00:00Z`);

// What a payment is for, as the statements show it: "December" for a month,
// "Nov 2026 to Nov 2027" for a year, the name of the pack for a pack.
export function refFor(plan, due, paidThrough) {
  if (plan.kind === 'pack') {
    return plan.name;
  }
  if (plan.kind === 'annual') {
    return `${SHORT_MONTH.format(noon(due))} to ${SHORT_MONTH.format(noon(paidThrough))}`;
  }
  return MONTH.format(noon(due));
}
