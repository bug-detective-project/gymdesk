import { Router } from 'express';
import { today } from '../clock.js';
import { query } from '../db/pool.js';

const router = Router();

// The turnstile controller posts the key tag it read and opens when the answer is { open: true }.
router.post('/turnstile/open', function (req, res, next) {
  const tag = req.body && req.body.tag;
  const gym = req.body && req.body.gym;
  if (!tag || !gym) {
    return res.status(400).json({ open: false, message: 'tag and gym are required' });
  }
  query('SELECT id, paid_through, visits_left FROM members WHERE key_tag = $1', [tag])
    .then(function (result) {
      const member = result.rows[0];
      if (!member) {
        return res.json({ open: false, message: 'Unknown key tag' });
      }
      const paid = member.paid_through && member.paid_through >= today();
      const hasVisits = member.visits_left > 0;
      if (!paid && !hasVisits) {
        return res.json({ open: false, message: 'Membership not paid' });
      }
      return query('INSERT INTO visits (member_id, loc_id, checked_in_at, day) VALUES ($1, $2, NOW(), $3)', [member.id, gym, today()]).then(function () {
        res.json({ open: true });
      });
    })
    .catch(next);
});

export default router;
