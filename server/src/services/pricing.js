import { addDays, addMonths, daysBetween, daysInMonth } from '../clock.js';

/**
 * What the chain charges. The annual plan is twelve months of the monthly price with the plan's
 * discount, rounded to the cent. Every quote of an annual plan comes from here.
 */
export function annualPriceCents(monthlyCents, discountPercent) {
  return Math.round((12 * monthlyCents * (100 - discountPercent)) / 100);
}

/** The lines of a plan's price: what it is made of, each in cents. */
function priceLines(plan) {
  if (plan.kind !== 'annual') {
    return [{ label: plan.name, cents: plan.price_cents }];
  }
  const full = 12 * plan.price_cents;
  return [
    { label: '12 months', unitCents: plan.price_cents, cents: full },
    { label: `Annual discount (${plan.discount_percent}%)`, cents: annualPriceCents(plan.price_cents, plan.discount_percent) - full },
  ];
}

const sum = (lines) => lines.reduce((total, line) => total + line.cents, 0);

/**
 * What a member pays when a plan starts on `day`, and what the payment gives: the last paid day of
 * a monthly or annual plan, or the visits of a pack and the day they stop being valid.
 */
export function firstPayment(plan, day) {
  const lines = priceLines(plan);
  if (plan.kind === 'pack') {
    return { lines, dueCents: sum(lines), paidThrough: null, visits: plan.visits, packExpiresOn: plan.valid_months ? addMonths(day, plan.valid_months) : day };
  }
  const months = plan.kind === 'annual' ? 12 : 1;
  return { lines, dueCents: sum(lines), paidThrough: addDays(addMonths(day, months), -1), visits: null, packExpiresOn: null };
}

/**
 * What a member pays to change plans today. The new plan starts today; the days of a monthly plan
 * that were paid and not used come back as credit, never more than the new plan costs.
 */
export function changePlan(member, currentPlan, newPlan, today) {
  const first = firstPayment(newPlan, today);
  // A switch to the annual plan: the twelve months, less the plan's discount.
  const quote
    = newPlan.kind === 'annual'
      ? (() => {
          const lines = [
            { label: '12 months', unitCents: newPlan.price_cents, cents: 12 * newPlan.price_cents },
            { label: `Annual discount (${newPlan.discount_percent}%)`, cents: -Math.round((newPlan.price_cents * newPlan.discount_percent) / 100) },
          ];
          return { ...first, lines, dueCents: sum(lines) };
        })()
      : first;
  if (currentPlan.kind !== 'monthly' || !member.paid_through || member.paid_through < today) {
    return quote;
  }
  const daysLeft = daysBetween(today, member.paid_through) + 1;
  const credit = Math.min(quote.dueCents, Math.round((currentPlan.price_cents * daysLeft) / daysInMonth(today)));
  const lines = [...quote.lines, { label: 'Credit for the days already paid', cents: -credit }];
  return { ...quote, lines, dueCents: sum(lines) };
}

/** The next payment of a monthly or annual plan: one more period after the last paid day. */
export function renewal(member, plan) {
  const lines
    = plan.kind === 'annual'
      ? [
          { label: '12 months', unitCents: plan.price_cents, cents: 12 * plan.price_cents },
          { label: `Annual discount (${plan.discount_percent}%)`, cents: -Math.round((plan.price_cents * plan.discount_percent) / 100) },
        ]
      : priceLines(plan);
  const due = addDays(member.paid_through, 1);
  return { lines, dueCents: sum(lines), paidThrough: addDays(addMonths(due, plan.kind === 'annual' ? 12 : 1), -1) };
}
