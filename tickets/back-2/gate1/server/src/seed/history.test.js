import { describe, expect, it } from 'vitest';
import { addDays, dayOf, momentAt } from '../clock.js';
import { buildHistory } from './history.js';
import { MEMBERS } from './members.js';
import { PLANS } from './plans.js';

const TODAY = '2026-12-03';
/** Beyond this many days back the history is the older one. */
const HISTORY_END = 60;
const members = MEMBERS.map((spec, index) => {
  const plan = PLANS.find((item) => item.key === spec.plan);
  return { id: index + 1, planId: PLANS.indexOf(plan) + 1, plan, spec };
});

describe('the history of the sample chain', () => {
  // The chain is created at any hour: just after midnight nothing of today may fall on yesterday.
  it.each(['00:05:00', '00:50:00', '09:30:00', '23:55:00'])('keeps everything of today inside today when it is created at %s', (time) => {
    const { visits, denied } = buildHistory(members, TODAY, momentAt(TODAY, time));
    const ofToday = visits.filter((visit) => visit.day === TODAY);
    expect(ofToday.length).toBeGreaterThan(30);
    expect(ofToday.map((visit) => dayOf(visit.checked_in_at))).toEqual(ofToday.map(() => TODAY));
    expect(denied.map((row) => dayOf(row.at))).toEqual(denied.map(() => TODAY));
    for (const visit of ofToday.filter((item) => item.checked_out_at)) {
      expect(visit.checked_out_at.getTime()).toBeGreaterThanOrEqual(visit.checked_in_at.getTime());
    }
  });

  it('every visit of a past day ends after it starts', () => {
    const { visits } = buildHistory(members, TODAY, momentAt(TODAY, '12:00:00'));
    expect(visits.filter((visit) => visit.checked_out_at && visit.checked_out_at < visit.checked_in_at)).toEqual([]);
  });

  // The report of the year shows twelve months of bars, not two.
  it('has visits in every month of the year that ends today, and none before a member joined', () => {
    const { visits } = buildHistory(members, TODAY, momentAt(TODAY, '12:00:00'));
    const from = addDays(TODAY, -364);
    const perMonth = new Map();
    visits.filter((visit) => visit.day >= from).forEach((visit) => perMonth.set(visit.day.slice(0, 7), (perMonth.get(visit.day.slice(0, 7)) ?? 0) + 1));
    expect(perMonth.size).toBe(13);
    for (const [month, count] of perMonth) {
      // The first and the last month of the period are only a few days long.
      expect([month, count > (month === from.slice(0, 7) || month === TODAY.slice(0, 7) ? 0 : 200)]).toEqual([month, true]);
    }
    const joined = new Map(members.map((member) => [member.id, member.spec.joined]));
    expect(visits.filter((visit) => visit.day < joined.get(visit.member_id))).toEqual([]);
    // Nobody trains on a day the plan no longer covered: a member whose access ended long ago stops there.
    const ended = members.filter(({ spec, plan }) => plan.kind !== 'pack' && spec.through < -HISTORY_END);
    expect(ended.length).toBeGreaterThan(0);
    for (const { id, spec } of ended) {
      expect(visits.filter((visit) => visit.member_id === id && visit.day > addDays(TODAY, spec.through))).toEqual([]);
    }
  });
});
