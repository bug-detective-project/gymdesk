import { Router } from 'express';
import { NotFoundError, UnprocessableError } from '../errors.js';
import { idOf } from '../ids.js';
import { normalizeKind } from '../services/kinds.js';
import { findPlan, hasMembers, listPlans, savePlan, setArchived, toPlan } from '../services/plans.js';
import { check, planConstraints } from '../validators.js';

const router = Router();

function checkPlan(body) {
  const fields = check(body, planConstraints) || {};
  // kind always comes lowercase from the form
  const kind = normalizeKind(body && body.kind);
  if (!kind) {
    fields.kind = 'Choose monthly, annual or visit pack';
  }
  if (kind === 'pack' && !fields.visits && !body.visits) {
    fields.visits = 'Enter how many visits the pack has';
  }
  return Object.keys(fields).length > 0 ? fields : null;
}

router.get('/plans', function (req, res, next) {
  listPlans({ archived: req.query.archived === '1' })
    .then(function (plans) {
      res.json({ plans: plans.map(toPlan) });
    })
    .catch(next);
});

router.post('/plans', function (req, res, next) {
  const fields = checkPlan(req.body);
  if (fields) {
    return next(new UnprocessableError(fields));
  }
  savePlan(req.body)
    .then(function (plan) {
      res.status(201).json({ plan: toPlan(plan) });
    })
    .catch(next);
});

router.put('/plans/:id', function (req, res, next) {
  const fields = checkPlan(req.body);
  if (fields) {
    return next(new UnprocessableError(fields));
  }
  findPlan(idOf(req.params.id))
    .then(function (found) {
      if (!found) {
        throw new NotFoundError('There is no plan with this number');
      }
      return hasMembers(found.id).then(function (used) {
        if (used && normalizeKind(req.body.kind) !== found.kind) {
          throw new UnprocessableError({ kind: 'A plan that has members keeps its kind' });
        }
        return savePlan(req.body, found.id);
      });
    })
    .then(function (plan) {
      res.json({ plan: toPlan(plan) });
    })
    .catch(next);
});

function archive(archived) {
  return function (req, res, next) {
    findPlan(idOf(req.params.id))
      .then(function (found) {
        if (!found) {
          throw new NotFoundError('There is no plan with this number');
        }
        return setArchived(found.id, archived);
      })
      .then(function (plan) {
        res.json({ plan: toPlan(plan) });
      })
      .catch(next);
  };
}

router.post('/plans/:id/archive', archive(true));
router.post('/plans/:id/restore', archive(false));

export default router;
