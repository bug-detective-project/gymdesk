import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BILLING_SUMMARY, CHLOE_RENEWAL, DUES, refusal } from '../../test/mockApi';
import { renderApp } from '../../test/renderApp';

describe('the Billing screen', () => {
  const dues = (request) => {
    const status = request.query.get('status');
    const shown = status === 'overdue' ? DUES.filter((due) => due.daysLate > 0) : status === 'paid' ? DUES.filter((due) => due.status === 'paid') : status === 'due' ? DUES.filter((due) => due.status === 'due') : DUES;
    return { dues: shown };
  };
  const open = (routes = {}) =>
    renderApp('/billing', {
      routes: { 'GET /api/billing/summary': BILLING_SUMMARY, 'GET /api/billing/dues': dues, 'GET /api/payments/renewal-quote': CHLOE_RENEWAL, ...routes },
    });
  const row = (name) => screen.getByRole('link', { name }).closest('tr');

  it('shows what was collected, what is due and what is overdue', async () => {
    const { api } = await open();
    expect(await screen.findByText('$18,412.60')).toBeInTheDocument();
    expect(screen.getByText('376 payments')).toBeInTheDocument();
    expect(screen.getByText('$2,107.00')).toBeInTheDocument();
    expect(screen.getByText('$637.00')).toBeInTheDocument();
    expect(screen.getByText('13 members past the 7 days of grace')).toBeInTheDocument();
    expect(screen.getByText('Dues of December 2026 · Denver LoDo')).toBeInTheDocument();
    expect(api.sent('GET /api/billing/summary')[0].query.get('locationId')).toBe('1');
  });

  it('says how late each due is', async () => {
    await open();
    await screen.findByRole('link', { name: 'Hannah Kim' });
    expect(within(row('Hannah Kim')).getByText('Overdue 13 days')).toBeInTheDocument();
    expect(within(row('Owen Park')).getByText('In grace · 5 days')).toBeInTheDocument();
    expect(within(row('Noah Fischer')).getByText('Due')).toBeInTheDocument();
    expect(within(row('Marcus Bell')).getByText('Paid')).toBeInTheDocument();
    expect(within(row('Marcus Bell')).queryByRole('button', { name: /Record payment/ })).not.toBeInTheDocument();
    expect(row('Chloé Martin')).toHaveTextContent('$499.80');
  });

  it('filters the overdue dues', async () => {
    const { user, api } = await open();
    await screen.findByRole('link', { name: 'Noah Fischer' });
    await user.click(screen.getByRole('button', { name: 'Overdue' }));
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Noah Fischer' })).not.toBeInTheDocument());
    expect(screen.getByRole('link', { name: 'Hannah Kim' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Overdue' })).toHaveAttribute('aria-pressed', 'true');
    expect(api.sent('GET /api/billing/dues').at(-1).query.get('status')).toBe('overdue');
  });

  it('finds a member typed without the accent', async () => {
    const { user } = await open();
    await screen.findByRole('link', { name: 'Chloé Martin' });
    await user.type(screen.getByRole('searchbox', { name: 'Search dues' }), 'chloe');
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Chloé Martin' })).toBeInTheDocument();
  });

  it('follows the location chosen in the top bar', async () => {
    const { user, api } = await open();
    await screen.findByRole('link', { name: 'Hannah Kim' });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Location' }), 'All locations');
    await waitFor(() => expect(api.sent('GET /api/billing/summary').at(-1).query.get('locationId')).toBeNull());
    expect(await screen.findByText('Dues of December 2026 · All locations')).toBeInTheDocument();
  });

  it('shows the renewal quote of an annual plan', async () => {
    const { user, api } = await open();
    await screen.findByRole('link', { name: 'Chloé Martin' });
    await user.click(within(row('Chloé Martin')).getByRole('button', { name: 'Record payment' }));
    const dialog = await screen.findByRole('dialog', { name: 'Record payment' });
    expect(await within(dialog).findByText('12 months at $49.00')).toBeInTheDocument();
    expect(within(dialog).getByText('−$88.20')).toBeInTheDocument();
    expect(within(dialog).getByText('Annual discount (15%)')).toBeInTheDocument();
    expect(within(dialog).getByText('Paid through Nov 23, 2027 once this is recorded.')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Record $499.80' })).toBeInTheDocument();
    expect(api.sent('GET /api/payments/renewal-quote')[0].query.get('memberId')).toBe('6');
  });

  it('records a payment and takes the member off the overdue list', async () => {
    let paid = false;
    const { user, api } = await open({
      'GET /api/billing/dues': () => ({ dues: paid ? DUES.filter((due) => due.name !== 'Chloé Martin') : DUES }),
      'POST /api/payments': () => {
        paid = true;
        return new Response(JSON.stringify({ member: { id: 6 }, payment: { id: 900, amountCents: 49980 } }), { status: 201 });
      },
    });
    await screen.findByRole('link', { name: 'Chloé Martin' });
    await user.click(within(row('Chloé Martin')).getByRole('button', { name: 'Record payment' }));
    await user.selectOptions(await screen.findByRole('combobox', { name: 'Method' }), 'Cash');
    await user.click(await screen.findByRole('button', { name: 'Record $499.80' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Chloé Martin' })).not.toBeInTheDocument());
    expect(api.sent('POST /api/payments')[0].body).toEqual({ memberId: 6, dueOn: '2026-11-24', method: 'cash', paidOn: '2026-12-03' });
  });

  it('the Record button is disabled while the payment is being saved', async () => {
    let answer;
    const { user, api } = await open({ 'POST /api/payments': () => new Promise((resolve) => (answer = resolve)) });
    await screen.findByRole('link', { name: 'Chloé Martin' });
    await user.click(within(row('Chloé Martin')).getByRole('button', { name: 'Record payment' }));
    const record = await screen.findByRole('button', { name: 'Record $499.80' });
    await user.click(record);
    expect(record).toBeDisabled();
    await user.click(record);
    expect(api.sent('POST /api/payments')).toHaveLength(1);
    answer(refusal(409, 'Chloé Martin has nothing to pay this month'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Chloé Martin has nothing to pay this month');
    expect(record).toBeEnabled();
  });

  it('says so when the day of the gyms cannot be loaded', async () => {
    await open({ 'GET /api/today': () => refusal(500, 'Something went wrong on the server') });
    expect(await screen.findByText('The day of the gyms could not be loaded: Something went wrong on the server')).toBeInTheDocument();
  });

  it('the Export link points at the CSV of the dues', async () => {
    const { user } = await open();
    await screen.findByRole('link', { name: 'Hannah Kim' });
    expect(screen.getByRole('link', { name: 'Export' })).toHaveAttribute('href', '/api/billing/export.csv?locationId=1&status=all');
    await user.click(screen.getByRole('button', { name: 'Overdue' }));
    await waitFor(() => expect(screen.getByRole('link', { name: 'Export' })).toHaveAttribute('href', '/api/billing/export.csv?locationId=1&status=overdue'));
  });
});
