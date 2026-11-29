import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import { getList } from '../../api/api';
import { Avatar } from '../../components/Avatar.tsx';
import { Icon } from '../../components/Icon.tsx';
import { fetchMembers } from '../../redux/actions/memberActions';
import { selectAllPlans } from '../../redux/selectors/plans';
import type { Location, Member } from '../../types.ts';
import { formatDay, formatDayTime } from '../../utils/format';
import { matches } from '../../utils/search.ts';
import { StatusBadge } from './status.tsx';

const PAGE_SIZE = 25;
const STATUSES = [
  { id: 'all', label: 'All', has: (_status: string) => true },
  { id: 'active', label: 'Active', has: (status: string) => status === 'active' },
  { id: 'overdue', label: 'Overdue', has: (status: string) => status === 'overdue' || status === 'grace' },
  { id: 'frozen', label: 'Frozen', has: (status: string) => status === 'frozen' },
  { id: 'canceled', label: 'Canceled', has: (status: string) => status === 'canceled' },
];
const SORT_TEXT: any = { name: 'last name', last_visit: 'last visit' };
/** The order a column starts in, and how the footer says the other one. */
const FIRST_DIR: any = { name: 'asc', last_visit: 'desc' };
const TURNED_TEXT: any = { name: ', Z to A', last_visit: ', oldest first' };
const SORT_CHOICES = [
  { value: 'name asc', label: 'Last name, A to Z' },
  { value: 'name desc', label: 'Last name, Z to A' },
  { value: 'last_visit desc', label: 'Last visit, newest first' },
  { value: 'last_visit asc', label: 'Last visit, oldest first' },
];

function planText(member: Member) {
  return member.plan.kind === 'pack' ? `${member.plan.name} · ${member.visitsLeft} left` : member.plan.name;
}

export function MembersPage() {
  const dispatch: any = useDispatch();
  const members = useSelector((state: any) => state.members);
  const locationId = useSelector((state: any) => state.location.id);
  const plans = useSelector(selectAllPlans);
  const [locations, setLocations] = useState<Location[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [planId, setPlanId] = useState('');
  const [page, setPage] = useState(0);

  // The list is asked for once; after that it changes only when the desk sorts or reloads it.
  useEffect(() => {
    if (!members.loaded && !members.loading && !members.error) {
      dispatch(fetchMembers());
    }
  }, [dispatch, members.loaded, members.loading, members.error]);

  useEffect(() => {
    getList('/api/locations', 'locations').then(setLocations);
  }, []);

  const wanted = STATUSES.find((item) => item.id === status)!;
  const found = members.ids
    .map((id: number) => members.list[id])
    .filter((member: Member) => (locationId === 'all' || member.locationId === locationId) && wanted.has(member.status!) && (planId === '' || String(member.plan.id) === planId) && matches(member, search));
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const shown = found.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const first = found.length === 0 ? 0 : current * PAGE_SIZE + 1;
  const count = found.length === 1 ? '1 member' : `${found.length} members`;
  const locationName = (id: any) => locations.find((location) => location.id === id)?.name ?? '';

  const dir = members.dir ?? FIRST_DIR[members.sort];
  /** A click on the column the list is sorted by turns the order around; another column starts in its own order. */
  const sortBy = (sort: string) => {
    setPage(0);
    dispatch(fetchMembers(sort, sort === members.sort ? (dir === 'asc' ? 'desc' : 'asc') : FIRST_DIR[sort]));
  };
  const sortTo = (choice: string) => {
    const [sort, to] = choice.split(' ');
    setPage(0);
    dispatch(fetchMembers(sort, to));
  };
  const ariaSort = (sort: string) => (members.sort === sort ? (dir === 'asc' ? 'ascending' : 'descending') : undefined);
  const sortedText = SORT_TEXT[members.sort] + (dir === FIRST_DIR[members.sort] ? '' : TURNED_TEXT[members.sort]);
  const home = locationId === 'all' ? null : locations.find((location) => location.id === locationId);
  const narrow = (apply: () => void) => {
    apply();
    setPage(0);
  };

  return (
    <>
      <div className="head">
        <div>
          <h1>Members</h1>
          <p>{locationId === 'all' ? 'Everyone who trains at Tallgrass, in the three locations.' : `Members whose home location is ${home?.name ?? '…'}.`}</p>
        </div>
        <div className="actions">
          <Link className="btn primary" to="/members/new">
            <Icon name="userplus" />
            Add member
          </Link>
        </div>
      </div>

      {members.error && (
        <p className="note danger" role="alert">
          <Icon name="alert" />
          {members.error}
        </p>
      )}

      <section className="card">
        <header>
          <div className="toolbar" style={{ flex: 1 }}>
            <div className="search">
              <Icon name="search" />
              <input className="input" type="search" aria-label="Search members" placeholder="Name, email or key tag" value={search} onChange={(event: any) => narrow(() => setSearch(event.target.value))} />
            </div>
            <div className="seg" role="group" aria-label="Status">
              {STATUSES.map((item) => (
                <button key={item.id} type="button" aria-pressed={status === item.id} onClick={() => narrow(() => setStatus(item.id))}>
                  {item.label}
                </button>
              ))}
            </div>
            <label className="pick">
              <span className="sr">Plan</span>
              <select aria-label="Plan" value={planId} onChange={(event: any) => narrow(() => setPlanId(event.target.value))}>
                <option value="">Every plan</option>
                {plans.map((plan: any) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="pick sortpick">
              <span className="sr">Sort</span>
              <select aria-label="Sort" value={`${members.sort} ${dir}`} disabled={members.loading} onChange={(event: any) => sortTo(event.target.value)}>
                {SORT_CHOICES.map((choice) => (
                  <option key={choice.value} value={choice.value}>
                    {choice.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="btn ghost sm" aria-label="Reload" disabled={members.loading} onClick={() => dispatch(fetchMembers(members.sort, dir))}>
              <Icon name="refresh" />
            </button>
          </div>
        </header>
        <table className="rows">
          <thead>
            <tr>
              <th aria-sort={ariaSort('name')}>
                <button type="button" onClick={() => sortBy('name')}>
                  Member
                  <Icon name="sort" />
                </button>
              </th>
              <th>Plan</th>
              <th>Status</th>
              <th aria-sort={ariaSort('last_visit')}>
                <button type="button" onClick={() => sortBy('last_visit')}>
                  Last visit
                  <Icon name="sort" />
                </button>
              </th>
              <th>Home location</th>
              <th className="right">Next due</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((member: any) => (
              <tr key={member.id}>
                <td className="main">
                  <span className="person">
                    <Avatar firstName={member.firstName} lastName={member.lastName} />
                    <span>
                      <Link to={`/members/${member.id}`}>
                        <b>
                          {member.firstName} {member.lastName}
                        </b>
                      </Link>
                      <span>{member.email}</span>
                    </span>
                  </span>
                </td>
                <td data-l="Plan">{planText(member)}</td>
                <td data-l="Status">
                  <StatusBadge status={member.status} daysLate={member.daysLate} />
                </td>
                <td data-l="Last visit" className="num">
                  {member.lastVisit ? formatDayTime(member.lastVisit) : 'Never'}
                </td>
                <td data-l="Home location">{locationName(member.locationId)}</td>
                <td data-l="Next due" className="right num">
                  {member.dueOn ? formatDay(member.dueOn) : <span className="muted">No dues</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="pager">
          <span>
            {pages === 1 ? count : `Showing ${first} to ${first + shown.length - 1} of ${found.length}`} · sorted by {sortedText}
          </span>
          {pages > 1 && (
            <span className="actions">
              <button type="button" className="btn sm" disabled={current === 0} onClick={() => setPage(current - 1)}>
                Previous
              </button>
              <button type="button" className="btn sm" disabled={current === pages - 1} onClick={() => setPage(current + 1)}>
                Next
              </button>
            </span>
          )}
        </div>
      </section>
    </>
  );
}
