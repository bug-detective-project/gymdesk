import { MEMBERS_FAILED, MEMBERS_LOADED, MEMBERS_REQUESTED, MEMBERS_SORTED, MEMBER_CHANGED } from '../constants/memberTypes';

const initialState = {
  list: {},
  ids: [],
  sort: 'name',
  dir: 'asc',
  loading: false,
  loaded: false,
  error: null,
};

export default function members(state = initialState, action) {
  switch (action.type) {
    case MEMBERS_REQUESTED:
      return { ...state, loading: true, error: null };
    case MEMBERS_LOADED: {
      const list = {};
      action.members.forEach(function (member) {
        list[member.id] = member;
      });
      return {
        ...state,
        list: list,
        ids: action.members.map(function (member) {
          return member.id;
        }),
        sort: action.sort,
        dir: action.dir,
        loading: false,
        loaded: true,
        error: null,
      };
    }
    case MEMBERS_FAILED:
      return { ...state, loading: false, error: action.error };
    case MEMBERS_SORTED:
      return { ...state, ids: action.ids, sort: action.sort };
    case MEMBER_CHANGED:
      if (!state.list[action.member.id]) {
        return state;
      }
      return { ...state, list: { ...state.list, [action.member.id]: { ...state.list[action.member.id], ...action.member } } };
    default:
      return state;
  }
}
