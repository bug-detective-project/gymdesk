import members from './members';
import payments from './payments';
import plans from './plans';

// The reducers that were written before the slices. The store puts both kinds side by side.
export const classicReducers = {
  members: members,
  payments: payments,
  plans: plans,
};
