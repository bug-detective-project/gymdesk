import { Router } from 'express';
import { addDays, addMonths, daysInMonth, today } from '../clock.js';
import { USE_NEW_BILLING } from '../config.js';
import { amount, toCsv } from '../csv.js';
import { query, withTransaction } from '../db/pool.js';
import { ConflictError, UnprocessableError } from '../errors.js';
import { daysLate, dueOn, extend, isOverdue, refFor, statusOf } from '../services/billing.js';
import { MEMBER_SELECT, findMember, memberOrFail, planOf, toMemberDetail, toPayment } from '../services/members.js';
import { firstPayment, renewal } from '../services/pricing.js';
import { check, paymentConstraints } from '../validators.js';

const router = Router();

function fullName(row) {
  return row.first_name + ' ' + row.last_name;
}

function monthOf(day) {
  return { first: day.slice(0, 8) + '01', last: day.slice(0, 8) + String(daysInMonth(day)).padStart(2, '0') };
}

function locationOf(req) {
  const id = Number(req.query.locationId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// The dues of the month at a location (or at every one): what was paid in it, what is still to
// come and what is late. Late dues come first, the latest on top.
function loadDues(locationId, day) {
  const month = monthOf(day);
  const members = query(MEMBER_SELECT + ' WHERE ($1::int IS NULL OR m.loc_id = $1)', [locationId]);
  const paid = query(
    'SELECT pay.*, m.first_name, m.last_name, p.name AS plan_name FROM payments pay'
    + ' JOIN members m ON m.id = pay.member_id JOIN plans p ON p.id = pay.plan_id'
    + ' WHERE pay.paid_on BETWEEN $2 AND $3 AND ($1::int IS NULL OR m.loc_id = $1) ORDER BY pay.paid_on DESC, pay.id DESC',
    [locationId, month.first, day],
  );
  return Promise.all([members, paid]).then(function (results) {
    const open = [];
    results[0].rows.forEach(function (row) {
      const plan = planOf(row);
      const status = statusOf(row, plan, day);
      const due = dueOn(row);
      if (plan.kind === 'pack' || status === 'canceled' || status === 'frozen' || due > month.last) {
        return;
      }
      const next = renewal(row, plan);
      open.push({
        key: row.id + '-' + due,
        memberId: row.id,
        name: fullName(row),
        plan: plan.name,
        ref: refFor(plan, due, next.paidThrough),
        dueOn: due,
        status: status === 'active' ? 'due' : status,
        daysLate: daysLate(row, day),
        overdue: isOverdue(row, day),
        amountCents: next.dueCents,
        paidOn: null,
        method: null,
      });
    });
    const late = open
      .filter(function (due) {
        return due.daysLate > 0;
      })
      .sort(function (a, b) {
        return b.daysLate - a.daysLate || a.memberId - b.memberId;
      });
    const coming = open
      .filter(function (due) {
        return due.daysLate === 0;
      })
      .sort(function (a, b) {
        return a.dueOn.localeCompare(b.dueOn) || a.memberId - b.memberId;
      });
    const done = results[1].rows.map(function (row) {
      return {
        key: 'paid-' + row.id,
        memberId: row.member_id,
        name: fullName(row),
        plan: row.plan_name,
        ref: row.ref,
        dueOn: row.due_on,
        status: 'paid',
        daysLate: 0,
        amountCents: row.amount_cents,
        paidOn: row.paid_on,
        method: row.method,
      };
    });
    return { late: late, coming: coming, done: done, members: results[0].rows };
  });
}

// A due as the API answers it.
function toDue(due) {
  const { overdue: _overdue, ...shown } = due;
  return shown;
}

function pick(dues, status) {
  if (status === 'paid') {
    return dues.done;
  }
  if (status === 'due') {
    return dues.coming;
  }
  if (status === 'overdue') {
    return dues.late;
  }
  return dues.late.concat(dues.coming, dues.done);
}

function sum(rows) {
  return rows.reduce(function (total, row) {
    return total + row.amountCents;
  }, 0);
}

router.get('/billing/summary', function (req, res, next) {
  const day = today();
  loadDues(locationOf(req), day)
    .then(function (dues) {
      const overdue = dues.late.filter(function (due) {
        return due.overdue;
      });
      const soon = addDays(day, 30);
      const renewals = dues.members.filter(function (row) {
        const due = dueOn(row);
        return row.plan_kind === 'annual' && !row.canceled_on && due >= day && due <= soon;
      });
      res.json({
        month: day.slice(0, 7),
        collectedCents: sum(dues.done),
        payments: dues.done.length,
        dueCents: sum(dues.coming),
        dueMembers: dues.coming.length,
        overdueCents: sum(overdue),
        overdueMembers: overdue.length,
        renewals: renewals.length,
      });
    })
    .catch(next);
});

router.get('/billing/dues', function (req, res, next) {
  loadDues(locationOf(req), today())
    .then(function (dues) {
      res.json({ dues: pick(dues, req.query.status).map(toDue) });
    })
    .catch(next);
});

router.get('/billing/export.csv', function (req, res, next) {
  loadDues(locationOf(req), today())
    .then(function (dues) {
      const rows = pick(dues, req.query.status).map(function (due) {
        return [due.name, due.plan, due.ref, due.dueOn, due.status, due.daysLate, amount(due.amountCents), due.paidOn, due.method];
      });
      res
        .type('text/csv')
        .attachment('dues.csv')
        .send(toCsv(['Member', 'Plan', 'For', 'Due', 'Status', 'Days late', 'Amount', 'Paid on', 'Method'], rows));
    })
    .catch(next);
});

// What the member pays next: the open due of a monthly or annual plan, or one more pack.
function nextPayment(row, day) {
  const plan = planOf(row);
  if (plan.kind === 'pack') {
    const pack = firstPayment(plan, day);
    return { due: null, lines: pack.lines, dueCents: pack.dueCents, paidThrough: null, visits: plan.visits, packExpiresOn: pack.packExpiresOn };
  }
  const next = renewal(row, plan);
  return { due: dueOn(row), lines: next.lines, dueCents: next.dueCents, paidThrough: next.paidThrough, visits: null, packExpiresOn: null };
}

router.get('/payments/renewal-quote', function (req, res, next) {
  const day = today();
  memberOrFail(req.query.memberId)
    .then(function (row) {
      const next = nextPayment(row, day);
      res.json({
        memberId: row.id,
        name: fullName(row),
        plan: row.plan_name,
        kind: row.plan_kind,
        dueOn: next.due,
        lines: next.lines,
        dueCents: next.dueCents,
        paidThrough: next.paidThrough,
        visits: next.visits,
        packExpiresOn: next.packExpiresOn,
      });
    })
    .catch(next);
});

router.post('/payments', function (req, res, next) {
  const body = req.body || {};
  const day = today();
  const paidOn = body.paidOn || day;
  const fields = check(body, paymentConstraints) || {};
  if (!fields.paidOn && paidOn > day) {
    fields.paidOn = 'The payment day cannot be after today';
  }
  if (Object.keys(fields).length > 0) {
    return next(new UnprocessableError(fields));
  }
  let member;
  memberOrFail(body.memberId)
    .then(function (row) {
      member = row;
      const plan = planOf(row);
      if (row.canceled_on) {
        throw new ConflictError('This membership is canceled');
      }
      const next = nextPayment(row, day);
      if (plan.kind !== 'pack') {
        // The desk says which due day it is taking the money for: a second click on the same
        // payment names a day that is paid already.
        if (!body.dueOn) {
          throw new UnprocessableError({ dueOn: 'Say which due day is being paid' });
        }
        if (body.dueOn < next.due) {
          throw new ConflictError(fullName(row) + ' already paid what was due on ' + body.dueOn);
        }
        if (body.dueOn > next.due || next.due > monthOf(day).last) {
          throw new ConflictError(fullName(row) + ' has nothing to pay this month');
        }
      }
      const ref = refFor(plan, next.due || day, next.paidThrough);
      const insert = 'INSERT INTO payments (member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *';
      const values = [row.id, plan.id, ref, next.due || paidOn, paidOn, body.method, next.dueCents];
      if (USE_NEW_BILLING) {
        return withTransaction(function (run) {
          // A due is paid only while the last paid day is still the one this payment was quoted on:
          // two desks taking the same payment at once leave one payment, not two.
          let update;
          if (plan.kind === 'pack') {
            update = run('UPDATE members SET visits_left = COALESCE(visits_left, 0) + $2, pack_expires_on = $3 WHERE id = $1', [
              row.id,
              plan.visits,
              plan.valid_months ? addMonths(paidOn, plan.valid_months) : paidOn,
            ]);
          } else {
            update = run('UPDATE members SET paid_through = $2 WHERE id = $1 AND paid_through = $3', [row.id, extend(row.paid_through, plan.kind), row.paid_through]);
          }
          return update.then(function (updated) {
            if (updated.rowCount === 0) {
              throw new ConflictError(fullName(row) + ' already paid what was due on ' + next.due);
            }
            return run(insert, values);
          });
        });
      } else {
        // TODO(2022): remove when the Fort Collins desk stops using the old billing screen
        return query(insert, values).then(function (result) {
          return query('UPDATE members SET paid_through = $2 WHERE id = $1', [row.id, addMonths(row.paid_through, 1)]).then(function () {
            return result;
          });
        });
      }
    })
    .then(function (result) {
      return findMember(member.id).then(function (row) {
        res.status(201).json({ member: toMemberDetail(row, day), payment: toPayment(result.rows[0]) });
      });
    })
    .catch(next);
});

export default router;
