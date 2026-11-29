import { randomInt } from 'node:crypto';
import { addDays } from '../clock.js';
import { idOf } from '../ids.js';
import { getKnex } from '../db/knex.js';
import { ConflictError, NotFoundError, UnprocessableError } from '../errors.js';
import { daysLate, dueOn, freeze, freezeProblem, refFor, statusOf } from './billing.js';
import { findPlan, getPlan, toPlan } from './plans.js';
import { changePlan, renewal } from './pricing.js';

/** A member with the plan beside it and the moment of the last visit: what every list and profile starts from. */
export const MEMBER_SELECT = `
  select m.*, p.name as plan_name, p.kind as plan_kind, p.price_cents as plan_price_cents,
    p.discount_percent as plan_discount_percent, p.visits as plan_visits, p.valid_months as plan_valid_months,
    p.archived_at as plan_archived_at,
    (select max(v.checked_in_at) from visits v where v.member_id = m.id) as last_visit
  from members m
  join plans p on p.id = m.plan_id`;

/** The plan of a row that came from MEMBER_SELECT, with the columns of the plans table. */
export function planOf(row) {
  return {
    id: row.plan_id,
    name: row.plan_name,
    kind: row.plan_kind,
    price_cents: row.plan_price_cents,
    discount_percent: row.plan_discount_percent,
    visits: row.plan_visits,
    valid_months: row.plan_valid_months,
    archived_at: row.plan_archived_at,
  };
}

/** A member as the list shows it. */
export function toMemberRow(row, today) {
  const plan = planOf(row);
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    keyTag: row.key_tag,
    locationId: row.loc_id,
    plan: { id: plan.id, name: plan.name, kind: plan.kind },
    status: statusOf(row, plan, today),
    daysLate: daysLate(row, today),
    visitsLeft: row.visits_left,
    lastVisit: row.last_visit ? row.last_visit.toISOString() : null,
    dueOn: dueOn(row),
  };
}

/** A member as the profile shows it. */
export function toMemberDetail(row, today) {
  return {
    ...toMemberRow(row, today),
    phone: row.phone,
    birthday: row.birthday,
    joinedOn: row.joined_on,
    paidThrough: row.paid_through,
    packExpiresOn: row.pack_expires_on,
    frozenFrom: row.frozen_from,
    frozenUntil: row.frozen_until,
    canceledOn: row.canceled_on,
    cancelReason: row.cancel_reason,
    emergencyContact: row.emergency_contact,
  };
}

export function toPayment(row) {
  return { id: row.id, ref: row.ref, dueOn: row.due_on, paidOn: row.paid_on, method: row.method, amountCents: row.amount_cents };
}

export async function findMember(id) {
  const number = idOf(id);
  if (number === undefined) {
    return undefined;
  }
  const { rows } = await getKnex().raw(`${MEMBER_SELECT} where m.id = ?`, [number]);
  return rows[0];
}

/** The member with this number, or the 404 the API answers when there is none. */
export async function memberOrFail(id) {
  const row = await findMember(id);
  if (!row) {
    throw new NotFoundError('There is no member with this number');
  }
  return row;
}

/** A key tag no member has yet: TG- and six digits. */
export async function newKeyTag() {
  const knex = getKnex();
  for (;;) {
    const tag = `TG-${randomInt(100000, 1000000)}`;
    const taken = await knex('members').where({ key_tag: tag }).first('id');
    if (!taken) {
      return tag;
    }
  }
}

/** Everything the profile of a member shows. */
export async function loadProfile(id, today) {
  const knex = getKnex();
  const row = await memberOrFail(id);
  const plan = await getPlan(row.id);
  const payments = await knex('payments').where({ member_id: row.id }).orderBy('due_on', 'desc').limit(12);
  const visits = await knex('visits')
    .join('locations', 'locations.id', 'visits.loc_id')
    .where({ member_id: row.id })
    .orderBy('checked_in_at', 'desc')
    .limit(10)
    .select('visits.id', 'visits.day', 'visits.checked_in_at', 'visits.checked_out_at', 'locations.name as location');
  const days = (after) => knex('visits').where({ member_id: row.id }).where('day', '>', after).countDistinct({ days: 'day' }).first();
  const paysDues = plan.kind !== 'pack' && !row.canceled_on;
  return {
    member: toMemberDetail(row, today),
    plan: toPlan(plan),
    payments: payments.map(toPayment),
    nextPayment: paysDues ? { dueOn: dueOn(row), amountCents: renewal(row, plan).dueCents } : null,
    visits: visits.map((visit) => ({
      id: visit.id,
      day: visit.day,
      location: visit.location,
      checkedInAt: visit.checked_in_at.toISOString(),
      checkedOutAt: visit.checked_out_at ? visit.checked_out_at.toISOString() : null,
    })),
    visitsLast30Days: Number((await days(addDays(today, -30))).days),
    visitsThisYear: Number((await days(`${Number(today.slice(0, 4)) - 1}-12-31`)).days),
  };
}

/** What the member would pay today to change to another plan. */
export async function quoteChange(id, planId, today) {
  const row = await memberOrFail(id);
  const plan = await findPlan(idOf(planId));
  if (!plan || plan.archived_at) {
    throw new UnprocessableError({ planId: 'This plan is no longer sold' });
  }
  return { row, plan, quote: changePlan(row, planOf(row), plan, today) };
}

/** Changes the plan of a member today and records what was paid for it. */
export async function changePlanOf(id, planId, method, today) {
  const { row, plan, quote } = await quoteChange(id, planId, today);
  if (row.canceled_on) {
    throw new ConflictError('This membership is canceled');
  }
  let payment = null;
  await getKnex().transaction(async (trx) => {
    await trx('members')
      .where({ id: row.id })
      .update({ plan_id: plan.id, paid_through: quote.paidThrough, visits_left: quote.visits, pack_expires_on: quote.packExpiresOn, frozen_from: null, frozen_until: null });
    if (quote.dueCents > 0) {
      [payment] = await trx('payments')
        .insert({ member_id: row.id, plan_id: plan.id, ref: refFor(plan, today, quote.paidThrough), due_on: today, paid_on: today, method, amount_cents: quote.dueCents })
        .returning('*');
    }
  });
  return { member: toMemberDetail(await findMember(row.id), today), payment: payment && toPayment(payment) };
}

/** Ends a membership: the access lasts until the last paid day. */
export async function cancelMembership(id, today, reason) {
  const row = await memberOrFail(id);
  if (row.canceled_on) {
    throw new ConflictError('This membership is already canceled');
  }
  const why = typeof reason === 'string' && reason.trim() !== '' ? reason.trim().slice(0, 120) : null;
  await getKnex()('members').where({ id: row.id }).update({ canceled_on: today, cancel_reason: why, frozen_from: null, frozen_until: null });
  return toMemberDetail(await findMember(row.id), today);
}

const FREEZE_PROBLEMS = {
  too_short: 'A freeze lasts at least 7 days',
  too_long: 'A freeze lasts at most 3 months',
};

/** Freezes a monthly or annual membership from one day to another, both included. */
export async function freezeMembership(id, from, until, today) {
  const row = await memberOrFail(id);
  if (planOf(row).kind === 'pack' || row.canceled_on) {
    throw new ConflictError('Only a monthly or annual membership can be frozen');
  }
  if (row.frozen_until && row.frozen_until >= today) {
    throw new ConflictError('This membership is already frozen');
  }
  // A freeze moves the last paid day: on a late membership it would hide the debt.
  if (daysLate(row, today) > 0) {
    throw new ConflictError('A membership with a payment late cannot be frozen');
  }
  if (from < today) {
    throw new UnprocessableError({ from: 'A freeze starts today or later' });
  }
  const problem = freezeProblem(from, until);
  if (problem) {
    throw new UnprocessableError({ until: FREEZE_PROBLEMS[problem] });
  }
  await getKnex()('members').where({ id: row.id }).update(freeze(row, from, until));
  return toMemberDetail(await findMember(row.id), today);
}
