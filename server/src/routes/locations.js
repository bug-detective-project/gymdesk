import { Router } from 'express';
import { query } from '../db/pool.js';

const router = Router();

router.get('/locations', function (req, res, next) {
  query('SELECT id, name, capacity FROM locations ORDER BY id')
    .then(function (result) {
      res.json({ locations: result.rows });
    })
    .catch(next);
});

export default router;
