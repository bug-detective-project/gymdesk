import { Router } from 'express';
import { today } from '../clock.js';
import { toCsv } from '../csv.js';
import { BadRequestError } from '../errors.js';
import { PERIODS, attendance } from '../services/attendance.js';

const router = Router();

function periodOf(query) {
  const days = Number(query.days ?? 7);
  if (!PERIODS.includes(days)) {
    throw new BadRequestError(`Ask for one of these periods, in days: ${PERIODS.join(', ')}`);
  }
  const locationId = Number(query.locationId);
  return { days, locationId: Number.isInteger(locationId) && locationId > 0 ? locationId : null };
}

router.get('/reports/attendance', async (req, res) => {
  res.json(await attendance(periodOf(req.query), today()));
});

router.get('/reports/attendance.csv', async (req, res) => {
  const period = periodOf(req.query);
  const report = await attendance(period, today());
  const rows = report.byLocation.map((row) => [row.name, row.visits, row.members]);
  res
    .type('text/csv')
    .attachment('attendance.csv')
    // The totals of the report are the chain's only when no location was asked for.
    .send(toCsv(['Location', 'Visits', 'Members'], period.locationId ? rows : [...rows, ['All locations', report.visits, report.members]]));
});

export default router;
