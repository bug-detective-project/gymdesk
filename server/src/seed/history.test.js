import { describe, expect, it } from 'vitest';
import { dayOf, momentAt } from '../clock.js';
import { buildHistory } from './history.js';
import { MEMBERS } from './members.js';
import { PLANS } from './plans.js';

const TODAY = '2026-12-03';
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
});
