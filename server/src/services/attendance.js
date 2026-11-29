import { addDays, TIME_ZONE } from '../clock.js';
import { getKnex } from '../db/knex.js';

export const PERIODS = [7, 30, 365];
const FIRST_HOUR = 5;
const LAST_HOUR = 20;

/**
 * How much the gyms were used in the `days` days that end today. A visit is one member on one day:
 * coming back the same day, or training in two gyms on it, is still one visit in the total, and
 * one in each gym the member went to.
 */
export async function attendance({ days, locationId }, today) {
  const knex = getKnex();
  const from = addDays(today, -(days - 1));
  const inPeriod = (query) => {
    query.whereBetween('day', [from, today]);
    if (locationId) {
      query.where('loc_id', locationId);
    }
    return query;
  };

  // counts every check-in
  const perDay = await inPeriod(knex('visits'))
    .leftJoin('payments', function () {
      this.on('payments.member_id', 'visits.member_id').andOnBetween('payments.paid_on', [from, today]);
    })
    .groupBy('day')
    .select('day')
    .count({ visits: '*' });
  const visitsOn = new Map(perDay.map((row) => [row.day, Number(row.visits)]));
  const byDay = Array.from({ length: days }, (_item, index) => {
    const day = addDays(from, index);
    return { day, visits: visitsOn.get(day) ?? 0 };
  });

  const members = await inPeriod(knex('visits')).countDistinct({ members: 'member_id' }).first();
  const perLocation = await knex('visits')
    .whereBetween('day', [from, today])
    .groupBy('loc_id')
    .select('loc_id', knex.raw('count(distinct (member_id, day)) as visits'), knex.raw('count(distinct member_id) as members'));
  const locations = await knex('locations').orderBy('id');
  const byLocation = locations.map((location) => {
    const found = perLocation.find((row) => row.loc_id === location.id);
    return { locationId: location.id, name: location.name, visits: Number(found?.visits ?? 0), members: Number(found?.members ?? 0) };
  });

  const stay = await inPeriod(knex('visits'))
    .whereNotNull('checked_out_at')
    .select(knex.raw('avg(extract(epoch from (checked_out_at - checked_in_at))) as seconds'))
    .first();

  let byHour = Array.from({ length: LAST_HOUR - FIRST_HOUR + 1 }, (_item, index) => ({ hour: FIRST_HOUR + index, checkins: 0 }));
  try {
    const perHour = await inPeriod(knex('visits'))
      .select(knex.raw('extract(hour from checked_in_at at time zone ?)::int as hour', [TIME_ZONE]))
      .count({ checkins: '*' })
      .groupBy('hour');
    byHour = byHour.map((item) => ({ hour: item.hour, checkins: Number(perHour.find((row) => row.hour === item.hour)?.checkins ?? 0) }));
  } catch {
    // the chart is optional
  }
  const busiest = byHour.reduce((best, item) => (item.checkins > best.checkins ? item : best), { hour: null, checkins: 0 });

  return {
    from,
    to: today,
    visits: byDay.reduce((total, day) => total + day.visits, 0),
    members: Number(members.members),
    busiestHour: busiest.checkins > 0 ? busiest : null,
    averageStayMinutes: stay.seconds === null ? null : Math.round(Number(stay.seconds) / 60),
    byDay,
    byLocation,
    byHour,
  };
}
