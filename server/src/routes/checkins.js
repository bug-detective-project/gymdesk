import { Router } from 'express';
import { today } from '../clock.js';
import { BadRequestError } from '../errors.js';
import { idOf } from '../ids.js';
import { checkIn, checkOut, lookup, nowAt } from '../services/checkins.js';

const router = Router();

router.get('/checkins/lookup', async (req, res) => {
  const text = typeof req.query.q === 'string' ? req.query.q : '';
  res.json({ members: await lookup(text, today()) });
});

router.get('/checkins/now', async (req, res) => {
  const locationId = idOf(req.query.locationId);
  if (locationId === undefined) {
    throw new BadRequestError('Say which location: locationId');
  }
  res.json(await nowAt(locationId, today()));
});

router.post('/checkins', async (req, res) => {
  const { memberId, locationId } = req.body ?? {};
  if (idOf(memberId) === undefined || idOf(locationId) === undefined) {
    throw new BadRequestError('A check-in needs memberId and locationId');
  }
  res.status(201).json(await checkIn(memberId, locationId, today()));
});

router.post('/checkins/:visitId/checkout', async (req, res) => {
  res.json({ visit: await checkOut(idOf(req.params.visitId)) });
});

export default router;
