import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { FACTS, NOW, refusal } from '../../test/mockApi.ts';
import type { MockRequest } from '../../test/mockApi.ts';
import { renderApp } from '../../test/renderApp';

describe('the Check-in screen', () => {
  /** Who the mocked server already let in during a test. */
  const seen = new Set<number>();
  beforeEach(() => seen.clear());
  const everyone = Object.values(FACTS);
  const lookup = (request: MockRequest) => {
    const q = (request.query.get('q') ?? '').toLowerCase();
    return { members: everyone.filter((member) => member.keyTag.toLowerCase() === q || `${member.firstName} ${member.lastName}`.toLowerCase().includes(q)) };
  };
  const visit = (request: MockRequest) => {
    const { memberId, locationId } = request.body as { memberId: number; locationId: number };
    return new Response(JSON.stringify({ visit: { id: 500 + memberId, memberId, locationId, day: '2026-12-03', checkedInAt: '2026-12-04T00:42:00.000Z', checkedOutAt: null }, visitsLeft: null, alreadyHere: seen.has(memberId) || !seen.add(memberId) }), { status: 201 });
  };
  const open = (path = '/', routes = {}, location: number | 'all' = 1) =>
    renderApp(path, { location, routes: { 'GET /api/checkins/lookup': lookup, 'GET /api/checkins/now': NOW, 'POST /api/checkins': visit, ...routes } });
  const answer = () => screen.getByRole('region', { name: 'Answer' });
  const present = () => within(screen.getByRole('region', { name: 'In the gym now' })).getByTestId('present').textContent;

  it('shows Allowed for Marcus with his plan and last paid day', async () => {
    await open('/?q=TG-204817');
    expect(await screen.findByRole('heading', { name: 'Marcus Bell' })).toBeInTheDocument();
    expect(answer()).toHaveTextContent('Allowed');
    expect(answer()).toHaveTextContent('Monthly Unlimited · paid through Dec 31');
    expect(answer()).toHaveTextContent('Member since Mar 14, 2023');
    expect(answer()).toHaveTextContent('14 visits in the last 30 days');
    expect(within(answer()).getByRole('link', { name: 'Open profile' })).toHaveAttribute('href', '/members/1');
  });

  it('shows what is left of Grace\'s pack', async () => {
    const { user } = await open();
    await user.type(screen.getByRole('searchbox', { name: 'Key tag or member name' }), 'grace{Enter}');
    expect(await screen.findByRole('heading', { name: 'Grace Okafor' })).toBeInTheDocument();
    expect(answer()).toHaveTextContent('Allowed');
    expect(answer()).toHaveTextContent('10-Visit Pack · 3 visits left after this one');
  });

  it('shows Denied for Luis, with no visits left', async () => {
    await open('/?q=TG-300003');
    expect(await screen.findByRole('heading', { name: 'Luis Herrera' })).toBeInTheDocument();
    expect(answer()).toHaveTextContent('Denied');
    expect(answer()).toHaveTextContent('10-Visit Pack · no visits left');
    expect(within(answer()).getByRole('link', { name: 'Sell a new pack' })).toHaveAttribute('href', '/billing?pay=3');
    expect(within(answer()).queryByRole('button', { name: 'Check in' })).not.toBeInTheDocument();
  });

  it('shows Denied for Hannah and offers to record the payment', async () => {
    await open('/?q=TG-300004');
    expect(await screen.findByRole('heading', { name: 'Hannah Kim' })).toBeInTheDocument();
    expect(answer()).toHaveTextContent('Denied');
    expect(answer()).toHaveTextContent('Payment overdue since Nov 20 · $49.00');
    expect(within(answer()).getByRole('link', { name: 'Record payment' })).toHaveAttribute('href', '/billing?pay=4');
  });

  it('lists the members a name points at and lets the desk pick one', async () => {
    const { user } = await open();
    await user.type(screen.getByRole('searchbox', { name: 'Key tag or member name' }), 'ar{Enter}');
    const choices = await screen.findByRole('list', { name: 'Members found' });
    expect(within(choices).getAllByRole('button').map((button) => button.textContent)).toEqual([expect.stringContaining('Marcus Bell'), expect.stringContaining('Owen Park')]);
    await user.click(within(choices).getByRole('button', { name: /Owen Park/ }));
    expect(await screen.findByRole('heading', { name: 'Owen Park' })).toBeInTheDocument();
    expect(answer()).toHaveTextContent('Monthly Unlimited · payment due since Nov 28');
  });

  it('says so when nobody is found', async () => {
    const { user } = await open();
    await user.type(screen.getByRole('searchbox', { name: 'Key tag or member name' }), 'nobody{Enter}');
    expect(await screen.findByText('Nobody found for "nobody".')).toBeInTheDocument();
  });

  it('shows the count, the day and what needs the desk', async () => {
    await open();
    await waitFor(() => expect(present()).toBe('37'));
    expect(screen.getByRole('region', { name: 'In the gym now' })).toHaveTextContent('of 120');
    expect(screen.getByText('214')).toBeInTheDocument();
    expect(screen.getByText('9 denied · busiest hour 6 to 7 AM')).toBeInTheDocument();
    expect(screen.getByText('4 payments overdue')).toBeInTheDocument();
    expect(screen.getByText('2 packs with 1 visit left')).toBeInTheDocument();
    const latest = screen.getByRole('list', { name: 'Latest at this location' });
    expect(within(latest).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      expect.stringMatching(/Zoë Castellanos.*In.*5:39 PM/),
      expect.stringMatching(/Luis Herrera.*Denied.*5:31 PM/),
      expect.stringMatching(/Avery Collins.*Out.*5:28 PM/),
    ]);
  });

  it('checking in raises the present count', async () => {
    const { user, api } = await open('/?q=TG-204817');
    await screen.findByRole('heading', { name: 'Marcus Bell' });
    await waitFor(() => expect(present()).toBe('37'));
    await user.click(within(answer()).getByRole('button', { name: 'Check in' }));
    await waitFor(() => expect(present()).toBe('38'));
    expect(await screen.findByText('Marcus Bell is in.')).toBeInTheDocument();
    expect(api.sent('POST /api/checkins')[0].body).toEqual({ memberId: 1, locationId: 1 });
  });

  it('scanning two tags in a row raises the present count by two', async () => {
    const { user, api } = await open();
    await waitFor(() => expect(present()).toBe('37'));
    await user.keyboard('TG-204817{Enter}');
    await screen.findByText('Marcus Bell is in.');
    await user.keyboard('TG-300002{Enter}');
    await screen.findByText('Grace Okafor is in.');
    expect(present()).toBe('39');
    expect(api.sent('POST /api/checkins')).toHaveLength(2);
  });

  it('scanning a member who is already in does not count the member twice', async () => {
    const { user, api } = await open();
    await waitFor(() => expect(present()).toBe('37'));
    await user.keyboard('TG-204817{Enter}');
    await waitFor(() => expect(present()).toBe('38'));
    await user.keyboard('TG-204817{Enter}');
    await waitFor(() => expect(api.sent('POST /api/checkins')).toHaveLength(2));
    await screen.findByText('Marcus Bell is in.');
    expect(present()).toBe('38');
    expect(within(answer()).getByRole('button', { name: 'Check out' })).toBeInTheDocument();
  });

  it('offers the check-out only for a visit open at this location', async () => {
    await open('/?q=TG-204817', { 'GET /api/checkins/lookup': { members: [{ ...FACTS.marcus, visitedToday: true, openVisitId: 90, openVisitLocationId: 2 }] } });
    await screen.findByRole('heading', { name: 'Marcus Bell' });
    expect(within(answer()).queryByRole('button', { name: 'Check out' })).not.toBeInTheDocument();
    expect(within(answer()).getByRole('button', { name: 'Check in' })).toBeInTheDocument();
  });

  it('a scanned tag of a member who may not come in checks nobody in', async () => {
    const { user, api } = await open();
    await waitFor(() => expect(present()).toBe('37'));
    await user.keyboard('TG-300003{Enter}');
    expect(await screen.findByRole('heading', { name: 'Luis Herrera' })).toBeInTheDocument();
    expect(answer()).toHaveTextContent('Denied');
    expect(api.sent('POST /api/checkins')).toHaveLength(0);
    expect(present()).toBe('37');
  });

  it('shows the server\'s refusal as an error', async () => {
    const { user } = await open('/?q=TG-204817', { 'POST /api/checkins': () => refusal(409, 'Payment overdue since 2026-11-20', { reason: 'overdue' }) });
    await screen.findByRole('heading', { name: 'Marcus Bell' });
    await waitFor(() => expect(present()).toBe('37'));
    await user.click(within(answer()).getByRole('button', { name: 'Check in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('The server refused the check-in: Payment overdue since 2026-11-20');
    expect(answer()).toHaveTextContent('Allowed');
    expect(present()).toBe('37');
  });

  it('says so when the day of the gyms cannot be loaded', async () => {
    await open('/?q=TG-204817', { 'GET /api/today': () => refusal(500, 'Something went wrong on the server') });
    expect(await screen.findByText('The day of the gyms could not be loaded: Something went wrong on the server')).toBeInTheDocument();
  });

  it('asks for a location when the top bar shows all of them', async () => {
    await open('/', {}, 'all');
    expect(await screen.findByText('Choose a location in the top bar to check members in.')).toBeInTheDocument();
    expect(screen.queryByRole('searchbox', { name: 'Key tag or member name' })).not.toBeInTheDocument();
  });
});
