import { addDays, addMonths, now } from '../clock.js';
import { getKnex } from '../db/knex.js';
import { buildHistory } from './history.js';
import { MEMBERS } from './members.js';
import { LOCATIONS, PLANS } from './plans.js';
import { createRandom } from './random.js';

const AREA_CODES = { denver: ['303', '720'], boulder: ['303'], fortCollins: ['970'] };
const RELATIVES = ['Alex', 'Jordan', 'Sam', 'Morgan', 'Casey', 'Riley', 'Jamie', 'Taylor'];

/** maya.o'neil-díaz → maya.oneildiaz: what an e-mail address can carry. */
function plain(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
}

function planRow(plan) {
  return {
    name: plan.name,
    kind: plan.kind,
    price_cents: plan.priceCents,
    discount_percent: plan.discountPercent ?? 0,
    visits: plan.visits ?? null,
    valid_months: plan.validMonths ?? null,
    description: plan.description,
    archived_at: plan.archivedOn ? new Date(`${plan.archivedOn}T18:00:00Z`) : null,
  };
}

/** The row of a member of the roster, with the days counted from `today`. */
function memberRow(spec, index, today) {
  const random = createRandom(3000 + index);
  const plan = PLANS.find((item) => item.key === spec.plan);
  const area = AREA_CODES[spec.home][index % AREA_CODES[spec.home].length];
  // 555-0100 to 555-0199 are numbers no real phone has; 42 and 77 are in the roster by hand.
  const line = index === 42 ? 80 : index === 77 ? 81 : index;
  const student = spec.plan === 'student';
  const bought = spec.bought === undefined ? undefined : addDays(today, spec.bought);
  const day = (offset) => (offset === undefined ? null : addDays(today, offset));
  return {
    first_name: spec.first,
    last_name: spec.last,
    email: `${plain(spec.first)}.${plain(spec.last)}@example.com`,
    phone: spec.phone ?? `(${area}) 555-01${String(line).padStart(2, '0')}`,
    birthday: spec.birthday ?? `${student ? random.between(2000, 2007) : random.between(1962, 2001)}-${String(random.between(1, 12)).padStart(2, '0')}-${String(random.between(1, 28)).padStart(2, '0')}`,
    key_tag: spec.keyTag ?? `TG-${300000 + index * 7919}`,
    loc_id: LOCATIONS.findIndex((location) => location.key === spec.home) + 1,
    plan_id: PLANS.indexOf(plan) + 1,
    paid_through: plan.kind === 'pack' ? null : day(spec.through),
    visits_left: plan.kind === 'pack' ? spec.left : null,
    pack_expires_on: plan.kind !== 'pack' ? null : plan.validMonths ? addMonths(bought, plan.validMonths) : bought,
    frozen_from: day(spec.frozenFrom),
    frozen_until: day(spec.frozenUntil),
    canceled_on: day(spec.canceled),
    joined_on: spec.relativeJoin === undefined ? spec.joined : addDays(today, spec.relativeJoin),
    emergency_contact: spec.emergencyContact ?? (index % 3 === 1 ? `${random.pick(RELATIVES)} ${spec.last} · (${area}) 555-01${String(99 - (index % 20)).padStart(2, '0')}` : null),
  };
}

/** Fills an empty schema with the sample chain: Tallgrass Fitness as it is on `today`. */
export async function seedDatabase(today) {
  const knex = getKnex();
  await knex('locations').insert(LOCATIONS.map(({ name, capacity }) => ({ name, capacity })));
  await knex('plans').insert(PLANS.map(planRow));
  await knex('members').insert(MEMBERS.map((spec, index) => memberRow(spec, index, today)));

  // On an empty schema the ids are the positions in the roster, counted from 1.
  const members = MEMBERS.map((spec, index) => {
    const plan = PLANS.find((item) => item.key === spec.plan);
    const joined = spec.relativeJoin === undefined ? spec.joined : addDays(today, spec.relativeJoin);
    return { id: index + 1, planId: PLANS.indexOf(plan) + 1, plan, spec: { ...spec, joined } };
  });
  const { visits, payments, denied } = buildHistory(members, today, now({ GYMDESK_TODAY: today }));
  await knex.batchInsert('visits', visits, 500);
  await knex.batchInsert('payments', payments, 500);
  await knex('denied_checkins').insert(denied);
}
