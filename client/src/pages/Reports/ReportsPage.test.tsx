import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { REPORT, refusal } from '../../test/mockApi.ts';
import type { MockRequest } from '../../test/mockApi.ts';
import { renderApp } from '../../test/renderApp';

describe('the attendance report', () => {
  const open = (routes = {}, location: number | 'all' = 'all') => renderApp('/reports', { location, routes: { 'GET /api/reports/attendance': REPORT, ...routes } });

  it('shows the totals and one bar for each day', async () => {
    await open();
    await screen.findByText('412 check-ins in the period');
    // The totals show in their tiles and again in the last row of the table by location.
    expect(screen.getAllByText('4,318')).toHaveLength(2);
    expect(screen.getAllByText('1,092')).toHaveLength(2);
    expect(screen.getByText('6 to 7 AM')).toBeInTheDocument();
    expect(screen.getByText('412 check-ins in the period')).toBeInTheDocument();
    expect(screen.getByText('1 h 08 min')).toBeInTheDocument();
    expect(screen.getByText('Visits from Friday, Nov 27 to Thursday, Dec 3 · All locations')).toBeInTheDocument();
    const chart = screen.getByRole('img', { name: /^Visits by day:/ });
    expect(chart).toHaveAccessibleName('Visits by day: Fri 27 598, Sat 28 471, Sun 29 389, Mon 30 742, Tue 1 705, Wed 2 688, Thu 3 725');
    expect(chart.querySelectorAll('i')).toHaveLength(7);
  });

  it('asks for another period', async () => {
    const { user, api } = await open();
    await screen.findByText('412 check-ins in the period');
    expect((api.sent('GET /api/reports/attendance')[0] as MockRequest).query.get('days')).toBe('7');
    await user.click(screen.getByRole('button', { name: '30 days' }));
    await waitFor(() => expect((api.sent('GET /api/reports/attendance').at(-1) as MockRequest).query.get('days')).toBe('30'));
    expect(screen.getByRole('button', { name: '30 days' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'This year' }));
    await waitFor(() => expect((api.sent('GET /api/reports/attendance').at(-1) as MockRequest).query.get('days')).toBe('365'));
  });

  it('asks for the location chosen in the top bar', async () => {
    const { api } = await open({}, 2);
    await screen.findByText('412 check-ins in the period');
    expect((api.sent('GET /api/reports/attendance')[0] as MockRequest).query.get('locationId')).toBe('2');
  });

  it('the table by location ends with the total', async () => {
    await open();
    const table = (await screen.findByRole('columnheader', { name: 'Location' })).closest('table')!;
    expect(within(table).getAllByRole('row').slice(1).map((row) => row.textContent)).toEqual(['Denver LoDo1,904468', 'Boulder1,377352', 'Fort Collins1,037291', 'All locations4,3181,092']);
  });

  it('with one location chosen, the table marks its row and has no total of the chain', async () => {
    await open({}, 2);
    const table = (await screen.findByRole('columnheader', { name: 'Location' })).closest('table')!;
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows.map((row) => within(row).getAllByRole('cell')[0].textContent)).toEqual(['Denver LoDo', 'Boulder', 'Fort Collins']);
    expect(rows[1]).toHaveAttribute('aria-current', 'true');
    expect(rows[0]).not.toHaveAttribute('aria-current');
  });

  it('the Export link points at the CSV of the report', async () => {
    const { user } = await open({}, 2);
    await screen.findByText('412 check-ins in the period');
    expect(screen.getByRole('link', { name: 'Export' })).toHaveAttribute('href', '/api/reports/attendance.csv?days=7&locationId=2');
    await user.click(screen.getByRole('button', { name: '30 days' }));
    await waitFor(() => expect(screen.getByRole('link', { name: 'Export' })).toHaveAttribute('href', '/api/reports/attendance.csv?days=30&locationId=2'));
  });

  it('shows the error when the report cannot be loaded', async () => {
    await open({ 'GET /api/reports/attendance': () => refusal(500, 'Something went wrong on the server') });
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong on the server');
  });

  it('says so when nobody came in the period', async () => {
    await open({ 'GET /api/reports/attendance': { ...REPORT, visits: 0, members: 0, busiestHour: null, averageStayMinutes: null, byDay: REPORT.byDay.map((day) => ({ ...day, visits: 0 })) } });
    expect(await screen.findByText('No check-ins in the period')).toBeInTheDocument();
  });
});
