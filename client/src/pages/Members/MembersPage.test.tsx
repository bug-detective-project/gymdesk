import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MEMBERS, PLANS, moreMembers, refusal } from '../../test/mockApi.ts';
import type { MockRequest } from '../../test/mockApi.ts';
import { renderApp } from '../../test/renderApp';

describe('the Members screen', () => {
  const open = (members: unknown[] = MEMBERS, routes = {}, location: number | 'all' = 'all') =>
    renderApp('/members', { location, routes: { 'GET /api/members': { members }, 'GET /api/plans': { plans: PLANS }, ...routes } });
  const names = () => screen.getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('link')[0].textContent);
  const row = (name: string) => screen.getByRole('link', { name }).closest('tr')!;

  it('shows the members in the order the server sent', async () => {
    await open();
    await screen.findByRole('link', { name: 'Marcus Bell' });
    expect(names()).toEqual(MEMBERS.map((member) => `${member.firstName} ${member.lastName}`));
    expect(screen.getByText('12 members · sorted by last name')).toBeInTheDocument();
  });

  it('says the plan, the state and the next due day of each member', async () => {
    await open();
    await screen.findByRole('link', { name: 'Marcus Bell' });
    expect(row('Marcus Bell')).toHaveTextContent('Monthly Unlimited');
    expect(within(row('Marcus Bell')).getByText('Active')).toBeInTheDocument();
    expect(row('Marcus Bell')).toHaveTextContent('Jan 1, 2027');
    expect(row('Marcus Bell')).toHaveTextContent('Denver LoDo');
    expect(within(row('Hannah Kim')).getByText('Overdue 13 days')).toBeInTheDocument();
    expect(within(row('Owen Park')).getByText('In grace · 5 days')).toBeInTheDocument();
    expect(within(row('Sofia de la Cruz')).getByText('Frozen')).toBeInTheDocument();
    expect(within(row('Anna van der Berg')).getByText('Canceled')).toBeInTheDocument();
    expect(within(row('Luis Herrera')).getByText('No visits left')).toBeInTheDocument();
    expect(row('Grace Okafor')).toHaveTextContent('10-Visit Pack · 4 left');
    expect(row('Grace Okafor')).toHaveTextContent('No dues');
  });

  it('searches by key tag', async () => {
    const { user } = await open();
    await screen.findByRole('link', { name: 'Marcus Bell' });
    await user.type(screen.getByRole('searchbox', { name: 'Search members' }), 'TG-204817');
    expect(names()).toEqual(['Marcus Bell']);
    await user.clear(screen.getByRole('searchbox', { name: 'Search members' }));
    await user.type(screen.getByRole('searchbox', { name: 'Search members' }), 'angel');
    expect(names()).toEqual(['Ángel Ramírez']);
  });

  it('filters by status and by plan together', async () => {
    const { user } = await open();
    await screen.findByRole('link', { name: 'Marcus Bell' });
    await user.click(screen.getByRole('button', { name: 'Overdue' }));
    expect(names()).toEqual(['Hannah Kim', 'Owen Park']);
    await user.click(screen.getByRole('button', { name: 'Active' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Plan' }), 'Annual Unlimited');
    expect(names()).toEqual(['Zoë Castellanos', 'Ángel Ramírez']);
    await user.click(screen.getByRole('button', { name: 'Canceled' }));
    expect(names()).toEqual(['Anna van der Berg']);
  });

  it('pages 25 members at a time', async () => {
    const { user } = await open([...MEMBERS, ...moreMembers(30)]);
    await screen.findByRole('link', { name: 'Marcus Bell' });
    expect(names()).toHaveLength(25);
    expect(screen.getByText('Showing 1 to 25 of 42 · sorted by last name')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(names()).toHaveLength(17);
    expect(screen.getByText('Showing 26 to 42 of 42 · sorted by last name')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('asks the server again when the sort changes', async () => {
    const { user, api } = await open();
    await screen.findByRole('link', { name: 'Marcus Bell' });
    await user.click(screen.getByRole('button', { name: 'Last visit' }));
    await waitFor(() => expect(api.sent('GET /api/members')).toHaveLength(2));
    const asked = api.sent('GET /api/members').at(-1) as MockRequest;
    expect([asked.query.get('sort'), asked.query.get('dir')]).toEqual(['last_visit', 'desc']);
    expect(await screen.findByText('12 members · sorted by last visit')).toBeInTheDocument();
  });

  it('shows which column sorts the list, and turns the order around when it is clicked again', async () => {
    const { user, api } = await open();
    await screen.findByRole('link', { name: 'Marcus Bell' });
    const header = (name: string) => screen.getByRole('button', { name }).closest('th')!;
    expect(header('Member')).toHaveAttribute('aria-sort', 'ascending');
    expect(header('Last visit')).not.toHaveAttribute('aria-sort');
    await user.click(screen.getByRole('button', { name: 'Member' }));
    await waitFor(() => expect(api.sent('GET /api/members')).toHaveLength(2));
    const asked = api.sent('GET /api/members').at(-1) as MockRequest;
    expect([asked.query.get('sort'), asked.query.get('dir')]).toEqual(['name', 'desc']);
    expect(await screen.findByText('12 members · sorted by last name, Z to A')).toBeInTheDocument();
    expect(header('Member')).toHaveAttribute('aria-sort', 'descending');
  });

  it('sorts from a list too, for the cards of a narrow screen', async () => {
    const { user, api } = await open();
    await screen.findByRole('link', { name: 'Marcus Bell' });
    const sort = screen.getByRole('combobox', { name: 'Sort' });
    expect(sort).toHaveDisplayValue('Last name, A to Z');
    await user.selectOptions(sort, 'Last visit, oldest first');
    await waitFor(() => expect(api.sent('GET /api/members')).toHaveLength(2));
    const asked = api.sent('GET /api/members').at(-1) as MockRequest;
    expect([asked.query.get('sort'), asked.query.get('dir')]).toEqual(['last_visit', 'asc']);
    expect(await screen.findByText('12 members · sorted by last visit, oldest first')).toBeInTheDocument();
    expect(sort).toHaveDisplayValue('Last visit, oldest first');
  });

  it('lists the members whose home is the chosen location, and every member for all locations', async () => {
    const { user } = await open(MEMBERS, {}, 2);
    await screen.findByRole('link', { name: 'Grace Okafor' });
    expect(names()).toEqual(['Sofia de la Cruz', 'Grace Okafor', 'Ángel Ramírez', 'Anna van der Berg']);
    expect(screen.getByText('Members whose home location is Boulder.')).toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Location' }), 'All locations');
    expect(names()).toHaveLength(12);
    expect(screen.getByText('Everyone who trains at Tallgrass, in the three locations.')).toBeInTheDocument();
  });

  it('does not ask the server again when the screen is opened a second time', async () => {
    const { user, api } = await open();
    await screen.findByRole('link', { name: 'Marcus Bell' });
    await user.click(screen.getByRole('link', { name: 'Plans' }));
    await user.click(screen.getByRole('link', { name: 'Members' }));
    await screen.findByRole('link', { name: 'Marcus Bell' });
    expect(api.sent('GET /api/members')).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Reload' }));
    await waitFor(() => expect(api.sent('GET /api/members')).toHaveLength(2));
  });

  it('says so when the members cannot be loaded', async () => {
    await open([], { 'GET /api/members': () => refusal(500, 'Something went wrong on the server') });
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong on the server');
  });
});
