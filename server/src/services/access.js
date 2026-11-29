import { addDays, daysBetween } from '../clock.js';

/** How many days after the due day a member still gets in. */
export const GRACE_DAYS = 7;

const refused = (reason, detail) => ({ allowed: false, reason, detail });

/**
 * Whether the turnstile opens for a member today, and why not when it does not. `visitedToday`
 * says the member already came in today: coming back the same day never takes another visit.
 */
export function accessFor(member, plan, { today, visitedToday }) {
  if (member.frozen_from && member.frozen_from <= today && today <= member.frozen_until) {
    return refused('frozen', `Membership frozen until ${member.frozen_until}`);
  }
  if (plan.kind === 'pack') {
    if (visitedToday) {
      return { allowed: true, reason: 'ok', detail: `${plan.name} · already in today` };
    }
    if (member.pack_expires_on < today) {
      return refused('pack_expired', `The ${plan.name} was valid until ${member.pack_expires_on}`);
    }
    if (member.visits_left <= 0) {
      return refused('no_visits', `No visits left on the ${plan.name}`);
    }
    return { allowed: true, reason: 'ok', detail: `${plan.name} · ${member.visits_left} visits left` };
  }
  const due = addDays(member.paid_through, 1);
  const late = daysBetween(due, today);
  if (member.canceled_on) {
    // A canceled membership ends with the last paid day, with no days of grace.
    return late >= 0 ? refused('canceled', `Membership canceled; the last paid day was ${member.paid_through}`) : { allowed: true, reason: 'ok', detail: `${plan.name} · canceled, access until ${member.paid_through}` };
  }
  if (late > GRACE_DAYS) {
    return refused('overdue', `Payment overdue since ${due}`);
  }
  return { allowed: true, reason: 'ok', detail: `${plan.name} · paid through ${member.paid_through}` };
}
