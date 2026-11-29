/** @typedef {import('../../store/planTypes').PlanItem} PlanItem */
/** @typedef {{ plans: { items: PlanItem[] } }} State */

// The lists are kept per array of plans, so a screen gets the same list until the plans change.
const onSale = new WeakMap();
const archived = new WeakMap();

function kept(cache, items, keep) {
  if (!cache.has(items)) {
    cache.set(items, items.filter(keep));
  }
  return cache.get(items);
}

/**
 * @param {State} state
 * @returns {PlanItem[]}
 */
export function selectAllPlans(state) {
  return state.plans.items;
}

/**
 * @param {State} state
 * @returns {PlanItem[]}
 */
export function selectPlansOnSale(state) {
  return kept(onSale, state.plans.items, function (plan) {
    return !plan.archived;
  });
}

/**
 * @param {State} state
 * @returns {PlanItem[]}
 */
export function selectArchivedPlans(state) {
  return kept(archived, state.plans.items, function (plan) {
    return plan.archived;
  });
}

/**
 * @param {{ plans: { status: string } }} state
 * @returns {string}
 */
export function selectPlansStatus(state) {
  return state.plans.status;
}

/**
 * @param {{ plans: { error: string | null } }} state
 * @returns {string | null}
 */
export function selectPlansError(state) {
  return state.plans.error;
}
