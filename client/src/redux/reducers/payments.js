import { BILLING_FAILED, BILLING_LOADED, BILLING_REQUESTED } from '../constants/paymentTypes';

const initialState = {
  summary: null,
  dues: [],
  loading: false,
  error: null,
};

export default function payments(state = initialState, action) {
  switch (action.type) {
    case BILLING_REQUESTED:
      return { ...state, loading: true, error: null };
    case BILLING_LOADED:
      return { ...state, summary: action.summary, dues: action.dues, loading: false };
    case BILLING_FAILED:
      return { ...state, loading: false, error: action.error };
    default:
      return state;
  }
}
