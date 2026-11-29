import { PLANS_FAILED, PLANS_LOADED, PLANS_REQUESTED, PLAN_SAVED } from '../constants/planTypes';

/** @typedef {{ items: import('../../store/planTypes').PlanItem[], status: string, error: string | null }} PlansState */

/** @type {PlansState} */
const initialState = {
  items: [],
  status: 'idle',
  error: null,
};

// A plan the server answered goes over the one with its id, or at the end.
function put(items, plan) {
  const found = items.some(function (item) {
    return item.id === plan.id;
  });
  if (!found) {
    return items.concat([plan]);
  }
  return items.map(function (item) {
    return item.id === plan.id ? plan : item;
  });
}

/**
 * @param {PlansState} state
 * @returns {PlansState}
 */
export default function plans(state = initialState, action) {
  switch (action.type) {
    case PLANS_REQUESTED:
      return { ...state, status: 'loading', error: null };
    case PLANS_LOADED:
      return { ...state, items: action.plans, status: 'ready' };
    case PLANS_FAILED:
      return { ...state, status: 'failed', error: action.error || 'The plans could not be loaded' };
    case PLAN_SAVED:
      return { ...state, items: put(state.items, action.plan) };
    default:
      return state;
  }
}
