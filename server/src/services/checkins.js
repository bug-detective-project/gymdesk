import { addDays, now, TIME_ZONE } from '../clock.js';
import { getKnex } from '../db/knex.js';
import { DeniedError, NotFoundError } from '../errors.js';
import { accessFor } from './access.js';
import { dueOn } from './billing.js';
import { MEMBER_SELECT, memberOrFail, planOf } from './members.js';
import { renewal } from './pricing.js';

const LOOKUP_LIMIT = 5;
const LATEST_LIMIT = 8;
const HOUR = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: TIME_ZONE });

/** Text without case, accents and punctuation: "O'Brien" and "obrien" fold to the same thing. */
function fold(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/** The visit of today the member has not left yet, and the days the member came lately. */
async function recentVisits(memberId, today) {
  const knex = getKnex();
  const open = await knex('visits').where({ member_id: memberId, day: today }).whereNull('checked_out_at').orderBy('checked_in_at', 'desc').first('id', 'loc_id');
  const visitedToday = await knex('visits').where({ member_id: memberId, day: today }).first('id');
  const last30 = await knex('visits').where({ member_id: memberId }).where('day', '>', addDays(today, -30)).countDistinct({ days: 'day' }).first();
  return { openVisitId: open?.id ?? null, openVisitLocationId: open?.loc_id ?? null, visitedToday: Boolean(visitedToday), visitsLast30Days: Number(last30.days) };
}

/** What the check-in screen needs to know about a member to give its answer. */
async function factsOf(row, today) {
  const plan = planOf(row);
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    keyTag: row.key_tag,
    homeLocationId: row.loc_id,
    joinedOn: row.joined_on,
    plan: { id: plan.id, name: plan.name, kind: plan.kind },
    paidThrough: row.paid_through,
    dueOn: dueOn(row),
    dueCents: plan.kind === 'pack' ? null : renewal(row, plan).dueCents,
    visitsLeft: row.visits_left,
    packExpiresOn: row.pack_expires_on,
    frozenFrom: row.frozen_from,
    frozenUntil: row.frozen_until,
    canceledOn: row.canceled_on,
    ...(await recentVisits(row.id, today)),
  };
}

/**
 * The members a key tag or a piece of a name points at, at most five. A key tag typed whole gives
 * that member alone.
 */
export async function lookup(text, today) {
  const words = text.split(/\s+/).map(fold).filter(Boolean);
  if (words.length === 0) {
    return [];
  }
  const { rows } = await getKnex().raw(`${MEMBER_SELECT} order by m.last_name collate "en-US-x-icu", m.first_name collate "en-US-x-icu"`);
  const byTag = rows.filter((row) => fold(row.key_tag) === words.join(''));
  const found = byTag.length > 0 ? byTag : rows.filter((row) => words.every((word) => fold(`${row.first_name}${row.last_name}`).includes(word) || fold(row.key_tag).includes(word)));
  return Promise.all(found.slice(0, LOOKUP_LIMIT).map((row) => factsOf(row, today)));
}

const toVisit = (visit) => ({
  id: visit.id,
  memberId: visit.member_id,
  locationId: visit.loc_id,
  day: visit.day,
  checkedInAt: visit.checked_in_at.toISOString(),
  checkedOutAt: visit.checked_out_at ? visit.checked_out_at.toISOString() : null,
});

/**
 * Lets a member in at a location, or refuses and writes the refusal down. A visit left open
 * anywhere is closed first, and a pack loses one visit on the first entry of the day only.
 */
export async function checkIn(memberId, locationId, today) {
  const knex = getKnex();
  const row = await memberOrFail(memberId);
  const location = await knex('locations').where({ id: locationId }).first('id');
  if (!location) {
    throw new NotFoundError('There is no location with this number');
  }
  const plan = planOf(row);
  const moment = now();
  const { visitedToday, openVisitLocationId } = await recentVisits(row.id, today);
  const access = accessFor(row, plan, { today, visitedToday });
  if (!access.allowed) {
    await knex('denied_checkins').insert({ member_id: row.id, loc_id: location.id, reason: access.reason, at: moment });
    throw new DeniedError(access.detail, access.reason);
  }
  return knex.transaction(async (trx) => {
    await trx('visits').where({ member_id: row.id }).whereNull('checked_out_at').update({ checked_out_at: moment });
    const takesVisit = plan.kind === 'pack' && !visitedToday;
    if (takesVisit) {
      await trx('members').where({ id: row.id }).decrement('visits_left', 1);
    }
    const [visit] = await trx('visits').insert({ member_id: row.id, loc_id: location.id, checked_in_at: moment, day: today }).returning('*');
    // alreadyHere: the member had not left this gym yet, so nobody new came in.
    return { visit: toVisit(visit), visitsLeft: takesVisit ? row.visits_left - 1 : row.visits_left, alreadyHere: openVisitLocationId === location.id };
  });
}

/** Records that the member of a visit left. */
export async function checkOut(visitId) {
  const knex = getKnex();
  const found = visitId === undefined ? undefined : await knex('visits').where({ id: visitId }).first();
  if (!found) {
    throw new NotFoundError('There is no visit with this number');
  }
  if (!found.checked_out_at) {
    await knex('visits').where({ id: visitId }).update({ checked_out_at: now() });
  }
  return toVisit(await knex('visits').where({ id: visitId }).first());
}

/** What is going on at a location today: who is in, what the turnstile did, and what needs the desk. */
export async function nowAt(locationId, today) {
  const knex = getKnex();
  const location = await knex('locations').where({ id: locationId }).first();
  if (!location) {
    throw new NotFoundError('There is no location with this number');
  }
  const named = (table) =>
    knex(table)
      .join('members', 'members.id', `${table}.member_id`)
      .join('plans', 'plans.id', 'members.plan_id')
      .where(`${table}.loc_id`, location.id)
      .select(`${table}.*`, 'members.first_name', 'members.last_name', 'plans.name as plan');
  const visits = await named('visits').where('visits.day', today);
  const denied = await named('denied_checkins').whereRaw(`(denied_checkins.at at time zone ?)::date = ?`, [TIME_ZONE, today]);
  const packsWithOneVisit = await knex('members')
    .join('plans', 'plans.id', 'members.plan_id')
    .where({ 'members.loc_id': location.id, 'plans.kind': 'pack', 'members.visits_left': 1 })
    .where('members.pack_expires_on', '>=', today)
    .count()
    .first();

  const event = (kind, row, at) => ({ id: `${kind}-${row.id}`, name: `${row.first_name} ${row.last_name}`, plan: row.plan, kind, at: at.toISOString() });
  const events = [
    ...visits.map((visit) => event('in', visit, visit.checked_in_at)),
    ...visits.filter((visit) => visit.checked_out_at).map((visit) => event('out', visit, visit.checked_out_at)),
    ...denied.map((row) => event('denied', row, row.at)),
  ];
  // The hour of the gyms' clock with the most check-ins so far today.
  const perHour = new Map();
  for (const visit of visits) {
    const hour = Number(HOUR.format(visit.checked_in_at));
    perHour.set(hour, (perHour.get(hour) ?? 0) + 1);
  }
  const [busiest] = [...perHour].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  return {
    busiestHour: busiest ? { hour: busiest[0], checkins: busiest[1] } : null,
    present: visits.filter((visit) => !visit.checked_out_at).length,
    capacity: location.capacity,
    checkinsToday: visits.length,
    deniedToday: denied.length,
    attention: {
      overdueDeniedToday: new Set(denied.filter((row) => row.reason === 'overdue').map((row) => row.member_id)).size,
      packsWithOneVisit: Number(packsWithOneVisit.count),
    },
    latest: events.sort((a, b) => b.at.localeCompare(a.at)).slice(0, LATEST_LIMIT),
  };
}
