import { get, post, put } from '../../api/api';
import { PLANS_FAILED, PLANS_LOADED, PLANS_REQUESTED, PLAN_SAVED } from '../constants/planTypes';

function refusalOf(error) {
  return { message: error.message || 'The server could not be reached', fields: error.fields || {} };
}

export function loadPlans() {
  return function (dispatch) {
    dispatch({ type: PLANS_REQUESTED });
    return get('/api/plans?archived=1')
      .then(function (answer) {
        dispatch({ type: PLANS_LOADED, plans: answer.plans });
      })
      .catch(function (error) {
        dispatch({ type: PLANS_FAILED, error: refusalOf(error).message });
      });
  };
}

// A change to a plan resolves to an action: the saved plan, or `error` set and the refusal as its
// `payload`, so the form can show what the server said.
function changed(dispatch, request) {
  return request
    .then(function (answer) {
      return dispatch({ type: PLAN_SAVED, plan: answer.plan });
    })
    .catch(function (error) {
      return { type: PLAN_SAVED, error: true, payload: refusalOf(error) };
    });
}

export function savePlan(input) {
  return function (dispatch) {
    const body = Object.assign({}, input);
    delete body.id;
    return changed(dispatch, input.id === undefined ? post('/api/plans', body) : put('/api/plans/' + input.id, body));
  };
}

export function archivePlan(id) {
  return function (dispatch) {
    return changed(dispatch, post('/api/plans/' + id + '/archive'));
  };
}

export function restorePlan(id) {
  return function (dispatch) {
    return changed(dispatch, post('/api/plans/' + id + '/restore'));
  };
}
