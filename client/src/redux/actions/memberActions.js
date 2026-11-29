import { get } from '../../api/api';
import { loadPlans } from '../../store/plansSlice';
import { MEMBERS_FAILED, MEMBERS_LOADED, MEMBERS_REQUESTED, MEMBER_CHANGED } from '../constants/memberTypes';

export function fetchMembers(sort, dir) {
  return function (dispatch) {
    dispatch({ type: MEMBERS_REQUESTED });
    dispatch(loadPlans());
    return get('/api/members?sort=' + (sort || 'name') + '&dir=' + (dir || 'asc'))
      .then(function (answer) {
        dispatch({ type: MEMBERS_LOADED, members: answer.members, sort: sort || 'name', dir: dir || 'asc' });
      })
      .catch(function (error) {
        dispatch({ type: MEMBERS_FAILED, error: error.message });
      });
  };
}

// export function fetchMembersPage(page) {
//   return function (dispatch) {
//     dispatch({ type: MEMBERS_REQUESTED });
//     return get('/api/members?page=' + page + '&size=50').then(function (answer) {
//       dispatch({ type: MEMBERS_LOADED, members: answer.members, total: answer.total });
//     });
//   };
// }

export function memberChanged(member) {
  return { type: MEMBER_CHANGED, member: member };
}
