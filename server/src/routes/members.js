import { Router } from 'express';
import { today } from '../clock.js';
import { query, withTransaction } from '../db/pool.js';
import { BadRequestError, ConflictError, NotFoundError, UnprocessableError } from '../errors.js';
import { idOf } from '../ids.js';
import { refFor } from '../services/billing.js';
import {
  MEMBER_SELECT,
  cancelMembership,
  changePlanOf,
  findMember,
  freezeMembership,
  loadProfile,
  newKeyTag,
  quoteChange,
  toMemberDetail,
  toMemberRow,
  toPayment,
} from '../services/members.js';
import { findPlan } from '../services/plans.js';
import { firstPayment } from '../services/pricing.js';
import { check, contactConstraints, freezeConstraints, memberConstraints, planChangeConstraints } from '../validators.js';

const router = Router();

const ORDER_BY = {
  name: function (dir) {
    return 'm.last_name COLLATE "en-US-x-icu" ' + dir + ', m.first_name COLLATE "en-US-x-icu" ' + dir;
  },
  last_visit: function (dir) {
    return 'last_visit ' + dir + ' NULLS LAST, m.id';
  },
};

router.get('/members', function (req, res, next) {
  const sort = req.query.sort || 'name';
  const dir = req.query.dir === 'desc' ? 'DESC' : 'ASC';
  if (!Object.prototype.hasOwnProperty.call(ORDER_BY, sort)) {
    return next(new BadRequestError('Unknown sort: use name or last_visit'));
  }
  // the database sorts the names
  query(MEMBER_SELECT + ' ORDER BY ' + ORDER_BY[sort](dir))
    .then(function (result) {
      const day = today();
      res.json({
        members: result.rows.map(function (row) {
          return toMemberRow(row, day);
        }),
      });
    })
    .catch(next);
});

// The plan a form names, as long as the gym still sells it.
function planOnSale(planId) {
  return findPlan(idOf(planId)).then(function (plan) {
    if (!plan || plan.archived_at) {
      throw new UnprocessableError({ planId: 'This plan is no longer sold' });
    }
    return plan;
  });
}

function emailTaken(email, exceptId) {
  return query('SELECT id FROM members WHERE LOWER(email) = LOWER($1) AND id <> $2', [email, exceptId || 0]).then(function (result) {
    if (result.rowCount > 0) {
      throw new ConflictError('A member already has this e-mail', { email: 'A member already has this e-mail' });
    }
  });
}

router.get('/members/quote', function (req, res, next) {
  planOnSale(req.query.planId)
    .then(function (plan) {
      res.json(firstPayment(plan, today()));
    })
    .catch(next);
});

router.post('/members', function (req, res, next) {
  const body = req.body || {};
  const fields = check(body, memberConstraints);
  if (fields) {
    return next(new UnprocessableError(fields));
  }
  const day = today();
  let plan;
  let keyTag;
  planOnSale(body.planId)
    .then(function (found) {
      plan = found;
      return query('SELECT id FROM locations WHERE id = $1', [body.homeLocationId]);
    })
    .then(function (location) {
      if (location.rowCount === 0) {
        throw new UnprocessableError({ homeLocationId: 'Choose the home location' });
      }
      return emailTaken(body.email);
    })
    .then(newKeyTag)
    .then(function (tag) {
      keyTag = tag;
      const first = firstPayment(plan, day);
      return withTransaction(function (run) {
        return run(
          'INSERT INTO members (first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, joined_on)'
          + ' VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id',
          [
            body.firstName.trim(),
            body.lastName.trim(),
            body.email.trim(),
            body.phone || null,
            body.birthday || null,
            keyTag,
            body.homeLocationId,
            plan.id,
            first.paidThrough,
            first.visits,
            first.packExpiresOn,
            day,
          ],
        ).then(function (inserted) {
          const id = inserted.rows[0].id;
          return run(
            'INSERT INTO payments (member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES ($1, $2, $3, $4, $4, $5, $6) RETURNING *',
            [id, plan.id, refFor(plan, day, first.paidThrough), day, body.method || 'card', first.dueCents],
          ).then(function (payment) {
            return { id: id, payment: payment.rows[0] };
          });
        });
      });
    })
    .then(function (created) {
      return findMember(created.id).then(function (row) {
        res.status(201).json({ member: toMemberDetail(row, day), payment: toPayment(created.payment) });
      });
    })
    .catch(next);
});

router.get('/members/:id', function (req, res, next) {
  loadProfile(req.params.id, today())
    .then(function (profile) {
      res.json(profile);
    })
    .catch(next);
});

router.put('/members/:id', function (req, res, next) {
  const body = req.body || {};
  const fields = check(body, contactConstraints);
  if (fields) {
    return next(new UnprocessableError(fields));
  }
  findMember(req.params.id)
    .then(function (row) {
      if (!row) {
        throw new NotFoundError('There is no member with this number');
      }
      return emailTaken(body.email, row.id).then(function () {
        return query('UPDATE members SET first_name = $1, last_name = $2, email = $3, phone = $4, birthday = $5, emergency_contact = $6 WHERE id = $7', [
          body.firstName.trim(),
          body.lastName.trim(),
          body.email.trim(),
          body.phone || null,
          body.birthday || null,
          body.emergencyContact || null,
          row.id,
        ]);
      });
    })
    .then(function () {
      return findMember(req.params.id);
    })
    .then(function (row) {
      res.json({ member: toMemberDetail(row, today()) });
    })
    .catch(next);
});

router.get('/members/:id/plan-quote', function (req, res, next) {
  quoteChange(req.params.id, req.query.planId, today())
    .then(function (result) {
      res.json(result.quote);
    })
    .catch(next);
});

router.post('/members/:id/plan', function (req, res, next) {
  const body = req.body || {};
  const fields = check(body, planChangeConstraints);
  if (fields) {
    return next(new UnprocessableError(fields));
  }
  changePlanOf(req.params.id, body.planId, body.method || 'card', today())
    .then(function (result) {
      res.json(result);
    })
    .catch(next);
});

router.post('/members/:id/freeze', function (req, res, next) {
  const body = req.body || {};
  const fields = check(body, freezeConstraints);
  if (fields) {
    return next(new UnprocessableError(fields));
  }
  freezeMembership(req.params.id, body.from, body.until, today())
    .then(function (member) {
      res.json({ member: member });
    })
    .catch(next);
});

router.post('/members/:id/cancel', function (req, res, next) {
  cancelMembership(req.params.id, today(), req.body && req.body.reason)
    .then(function (member) {
      res.json({ member: member });
    })
    .catch(next);
});

export default router;
