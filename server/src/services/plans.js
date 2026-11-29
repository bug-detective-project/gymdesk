import { getKnex } from '../db/knex.js';
import { annualPriceCents } from './pricing.js';
import { normalizeKind } from './kinds.js';

const members = (knex) =>
  knex('members').whereNull('canceled_on').whereRaw('members.plan_id = plans.id').count().as('members');

/** The plan a member has. */
export async function getPlan(memberId) {
  const knex = getKnex();
  const plan = await knex('plans').join('members', 'members.plan_id', 'plans.id').where('members.id', memberId).first('plans.*');
  if (plan && plan.archived_at) {
    // A plan that is no longer sold falls back to the default one.
    const fallback = await knex('plans').whereNull('archived_at').where({ kind: 'monthly' }).orderBy('id').first();
    await knex('members').where({ id: memberId }).update({ plan_id: fallback.id });
    return fallback;
  }
  return plan;
}

export async function findPlan(id) {
  if (!Number.isInteger(id)) {
    return undefined;
  }
  const knex = getKnex();
  const plan = await knex('plans').where({ id }).first('plans.*', members(knex));
  return plan ? { ...plan, members: Number(plan.members) } : undefined;
}

/** The plans on sale, and after them the archived ones when asked for. */
export async function listPlans({ archived = false } = {}) {
  const knex = getKnex();
  const query = knex('plans').select('plans.*', members(knex)).orderByRaw('archived_at is not null, id');
  if (!archived) {
    query.whereNull('archived_at');
  }
  const plans = await query;
  return plans.map((plan) => ({ ...plan, members: Number(plan.members) }));
}

export async function savePlan(input, id) {
  const knex = getKnex();
  const kind = normalizeKind(input.kind);
  const row = {
    name: input.name.trim(),
    kind,
    price_cents: Number(input.priceCents),
    discount_percent: kind === 'annual' ? Number(input.discountPercent ?? 0) : 0,
    visits: kind === 'pack' ? Number(input.visits) : null,
    valid_months: kind === 'pack' && input.validMonths ? Number(input.validMonths) : null,
    description: input.description.trim(),
  };
  const [saved] = id ? await knex('plans').where({ id }).update(row).returning('id') : await knex('plans').insert(row).returning('id');
  return saved ? findPlan(saved.id) : undefined;
}

/** Whether any member, canceled ones included, is on this plan: their dues or visits follow its kind. */
export async function hasMembers(id) {
  const found = await getKnex()('members').where({ plan_id: id }).first('id');
  return Boolean(found);
}

export async function setArchived(id, archived) {
  const knex = getKnex();
  await knex('plans').where({ id }).update({ archived_at: archived ? knex.fn.now() : null });
  return findPlan(id);
}

/** A plan as the API answers it. */
export function toPlan(plan) {
  return {
    id: plan.id,
    name: plan.name,
    kind: plan.kind,
    priceCents: plan.price_cents,
    discountPercent: plan.discount_percent,
    annualCents: plan.kind === 'annual' ? annualPriceCents(plan.price_cents, plan.discount_percent) : null,
    visits: plan.visits,
    validMonths: plan.valid_months,
    description: plan.description,
    archived: plan.archived_at !== null,
    ...(plan.members !== undefined && { members: plan.members }),
  };
}
