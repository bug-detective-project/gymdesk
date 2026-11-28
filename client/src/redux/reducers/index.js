import members from './members';
import payments from './payments';

// The reducers that were written before the slices. The store puts both kinds side by side.
export const classicReducers = {
  members: members,
  payments: payments,
};
