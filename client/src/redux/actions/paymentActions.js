import { get, post } from '../../api/api';
import { BILLING_FAILED, BILLING_LOADED, BILLING_REQUESTED } from '../constants/paymentTypes';
import { memberChanged } from './memberActions';

function locationQuery(locationId) {
  return locationId === 'all' ? '' : 'locationId=' + locationId + '&';
}

export function fetchBilling(locationId, status) {
  return function (dispatch) {
    dispatch({ type: BILLING_REQUESTED });
    return Promise.all([get('/api/billing/summary?' + locationQuery(locationId)), get('/api/billing/dues?' + locationQuery(locationId) + 'status=' + status)])
      .then(function (answers) {
        dispatch({ type: BILLING_LOADED, summary: answers[0], dues: answers[1].dues });
      })
      .catch(function (error) {
        dispatch({ type: BILLING_FAILED, error: error.message });
      });
  };
}

// Records a payment and brings the dues up to date. The promise tells the dialog how the payment went.
export function recordPayment(payment, locationId, status) {
  return function (dispatch) {
    return post('/api/payments', payment).then(function (answer) {
      dispatch(memberChanged(answer.member));
      dispatch(fetchBilling(locationId, status)).catch(function () {});
      return answer;
    });
  };
}
