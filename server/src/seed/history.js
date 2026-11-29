import { addDays, addMonths, momentAt } from '../clock.js';
import { refFor } from '../services/billing.js';
import { annualPriceCents } from '../services/pricing.js';
import { TWO_GYMS } from './members.js';
import { LOCATIONS } from './plans.js';
import { createRandom } from './random.js';

const HISTORY_DAYS = 60;
/** The months before those sixty days, back to a year ago, so the report of the year has every month. */
const YEAR_DAYS = 365;
/** How many members are in each gym right now, and how many already came and left today. */
const TODAY_AT = { denver: { present: 12, left: 6 }, boulder: { present: 7, left: 5 }, fortCollins: { present: 5, left: 4 } };
/** Check-ins bunch up before work and after it. */
const BUSY_HOURS = [5, 6, 6, 6, 7, 7, 8, 9, 11, 12, 12, 15, 16, 17, 17, 17, 18, 18, 19, 20];

const locationId = (key) => LOCATIONS.findIndex((location) => location.key === key) + 1;
const fullName = (spec) => `${spec.first} ${spec.last}`;
const pad = (number) => String(number).padStart(2, '0');

/**
 * The visits, payments and refused check-ins of the sample chain. `members` are the roster entries
 * with the id each one got and its plan; `moment` is now, on the day `today`.
 */
export function buildHistory(members, today, moment) {
  const visits = [];
  const payments = [];
  for (const member of members) {
    const random = createRandom(7000 + member.id);
    visits.push(...olderVisits(member, today), ...pastVisits(member, today, random));
    payments.push(...paymentsOf(member, today, random));
  }
  visits.push(...visitsOfToday(members, today, moment));
  return { visits, payments, denied: deniedToday(members, today, moment) };
}

/** One visit on a past day: in at a busy hour, out about an hour later. */
function pastVisit(member, locId, today, offset, random) {
  const day = addDays(today, offset);
  const checkedIn = momentAt(day, `${pad(random.pick(BUSY_HOURS))}:${pad(random.between(0, 59))}:00`);
  const checkedOut = new Date(checkedIn.getTime() + random.between(40, 95) * 60_000);
  return { member_id: member.id, loc_id: locId, checked_in_at: checkedIn, checked_out_at: checkedOut, day };
}

function pastVisits(member, today, random) {
  const { spec, plan } = member;
  const home = locationId(spec.home);
  const offsets = new Set(plan.kind === 'pack' ? packOffsets(spec, plan, random) : unlimitedOffsets(spec, today, random));
  const elsewhere = new Map();
  if (fullName(spec) === 'Marcus Bell') {
    // Fourteen days in the last thirty, the day before yesterday's training in Boulder among them.
    for (let offset = -29; offset <= -1; offset += 1) {
      offsets.delete(offset);
    }
    [-1, -3, -5, -6, -8, -10, -12, -13, -15, -17, -20, -22, -26, -29].forEach((offset) => offsets.add(offset));
    elsewhere.set(-3, locationId('boulder'));
  } else if (TWO_GYMS.includes(fullName(spec))) {
    offsets.add(-2);
    offsets.add(-4);
    elsewhere.set(-4, (home % LOCATIONS.length) + 1);
  }
  return [...offsets].sort((a, b) => a - b).map((offset) => pastVisit(member, elsewhere.get(offset) ?? home, today, offset, random));
}

/**
 * The visits of the rest of the year, before the last sixty days. They draw from a random stream of
 * their own, so the sixty days, the payments and every number the tests pin stay as they were.
 */
function olderVisits(member, today) {
  const { spec, plan } = member;
  if (plan.kind === 'pack') {
    return [];
  }
  const random = createRandom(9000 + member.id);
  const rate = 0.15 + random.next() * 0.4;
  const last = lastDayIn(spec);
  const visits = [];
  for (let offset = -(YEAR_DAYS - 1); offset < -HISTORY_DAYS && offset <= last; offset += 1) {
    if (addDays(today, offset) >= spec.joined && random.next() < rate) {
      visits.push(pastVisit(member, locationId(spec.home), today, offset, random));
    }
  }
  return visits;
}

/** The last past day a monthly or annual member could have come: before the debt, the freeze, or the last visit known. */
function lastDayIn(spec) {
  return Math.min(-1, spec.lastVisit ?? -1, spec.through, spec.frozenFrom === undefined ? -1 : spec.frozenFrom - 1);
}

/** The past days a monthly or annual member came: only while the plan gave access. */
function unlimitedOffsets(spec, today, random) {
  const rate = 0.15 + random.next() * 0.4;
  const last = lastDayIn(spec);
  const offsets = [];
  for (let offset = -HISTORY_DAYS; offset <= last; offset += 1) {
    if (addDays(today, offset) >= spec.joined && random.next() < rate) {
      offsets.push(offset);
    }
  }
  if (spec.lastVisit !== undefined) {
    offsets.push(spec.lastVisit);
  }
  return offsets;
}

/** The days a pack member used a visit: as many as are gone from the pack, the last one known. */
function packOffsets(spec, plan, random) {
  const used = plan.visits - spec.left;
  const last = spec.lastVisit ?? (spec.bought === 0 ? 0 : -1);
  if (spec.bought === 0) {
    // Bought today: the visit is one of today's.
    return [];
  }
  // A pack that ran out of time stopped being used when it expired.
  const until = plan.validMonths && spec.bought < -plan.validMonths * 30 ? spec.bought + plan.validMonths * 30 - 3 : last;
  const days = new Set([until]);
  if (used === 1) {
    return [spec.bought];
  }
  days.add(spec.bought);
  while (days.size < used) {
    days.add(random.between(spec.bought, until));
  }
  return [...days];
}

/** Who is in each gym now and who already left today: members whose plan lets them in, at their own gym. */
function visitsOfToday(members, today, moment) {
  const startOfDay = momentAt(today, '00:00:00').getTime();
  const at = (minutesAgo, index) => new Date(Math.max(startOfDay + index * 60_000, moment.getTime() - minutesAgo * 60_000));
  const visits = [];
  for (const [home, counts] of Object.entries(TODAY_AT)) {
    const dayPass = members.filter(({ spec }) => spec.home === home && spec.bought === 0);
    const regulars = members.filter(
      ({ spec, plan }) => spec.home === home && plan.kind !== 'pack' && spec.through >= 0 && spec.frozenFrom === undefined && fullName(spec) !== 'Marcus Bell',
    );
    const present = [...dayPass, ...regulars].slice(0, counts.present);
    const left = regulars.slice(counts.present, counts.present + counts.left);
    present.forEach((member, index) => {
      visits.push({ member_id: member.id, loc_id: locationId(home), checked_in_at: at(6 + index * 9, index), checked_out_at: null, day: today });
    });
    left.forEach((member, index) => {
      const checkedIn = at(200 + index * 14, index);
      // Out some time after coming in, and never before it, whatever the hour the chain is created at.
      const checkedOut = new Date(Math.max(checkedIn.getTime(), Math.min(moment.getTime(), checkedIn.getTime() + (50 + index * 6) * 60_000)));
      visits.push({ member_id: member.id, loc_id: locationId(home), checked_in_at: checkedIn, checked_out_at: checkedOut, day: today });
    });
  }
  return visits;
}

/** What the turnstiles refused today. */
function deniedToday(members, today, moment) {
  const startOfDay = momentAt(today, '00:00:00').getTime();
  const refused = [
    ['Luis Herrera', 'no_visits', 25],
    ['Hannah Kim', 'overdue', 70],
    ['Megan Doyle', 'overdue', 40],
  ];
  return refused.map(([name, reason, minutesAgo]) => {
    const member = members.find(({ spec }) => fullName(spec) === name);
    return { member_id: member.id, loc_id: locationId(member.spec.home), reason, at: new Date(Math.max(startOfDay, moment.getTime() - minutesAgo * 60_000)) };
  });
}

/** What a member paid: the dues that led to the last paid day, or the pack. */
function paymentsOf(member, today, random) {
  const { spec, plan } = member;
  const method = () => random.pick(['card', 'card', 'card', 'card', 'card', 'card', 'card', 'cash', 'cash', 'transfer']);
  const paidOn = (due, delay) => {
    const day = addDays(due, delay);
    return day > today ? today : day;
  };
  const row = (ref, due, paid, how, amount) => ({ member_id: member.id, plan_id: member.planId, ref, due_on: due, paid_on: paid, method: how, amount_cents: amount });

  if (plan.kind === 'pack') {
    const bought = addDays(today, spec.bought);
    return [row(refFor(plan, bought), bought, bought, method(), plan.priceCents)];
  }
  const nextDue = addDays(addDays(today, spec.through), 1);
  if (plan.kind === 'annual') {
    const due = addMonths(nextDue, -12);
    const start = due < spec.joined ? spec.joined : due;
    return [row(refFor(plan, start, addDays(today, spec.through)), start, paidOn(start, random.between(0, 3)), method(), annualPriceCents(plan.priceCents, plan.discountPercent))];
  }
  const known = spec.payments ?? [];
  const rows = [];
  for (let back = 1; back <= Math.max(2, known.length); back += 1) {
    const due = addMonths(nextDue, -back);
    if (due < spec.joined) {
      break;
    }
    const [how, delay] = known[back - 1] ?? [method(), random.between(0, 3)];
    rows.push(row(refFor(plan, due), due, paidOn(due, delay), how, plan.priceCents));
  }
  return rows;
}
