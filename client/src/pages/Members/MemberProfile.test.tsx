import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CHANGE_QUOTE, MARCUS_PROFILE, MEMBERS, PLANS, refusal } from '../../test/mockApi.ts';
import { renderApp } from '../../test/renderApp';

describe('the profile of a member', () => {
  const annual = { ...MARCUS_PROFILE.member, plan: { id: 2, name: 'Annual Unlimited', kind: 'annual' }, paidThrough: '2027-12-02', dueOn: '2027-12-03' };
  const open = (routes = {}, path = '/members/1') =>
    renderApp(path, {
      routes: { 'GET /api/members': { members: MEMBERS }, 'GET /api/plans': { plans: PLANS }, 'GET /api/members/1': MARCUS_PROFILE, 'GET /api/members/1/plan-quote': CHANGE_QUOTE, ...routes },
    });

  it('shows the plan, the payments and the visits', async () => {
    await open();
    expect(await screen.findByRole('heading', { name: 'Marcus Bell', level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Key tag TG-204817/)).toHaveTextContent('member since Mar 14, 2023');
    const plan = screen.getByRole('heading', { name: 'Plan' }).closest('section')!;
    expect(plan).toHaveTextContent('Monthly Unlimited');
    expect(plan).toHaveTextContent('$49.00 a month');
    expect(plan).toHaveTextContent('Dec 31, 2026');
    const payments = screen.getByRole('heading', { name: 'Payments' }).closest('section')!;
    expect(within(payments).getAllByRole('row').slice(1).map((row) => row.textContent)).toEqual([
      expect.stringContaining('Jan 1, 2027'),
      expect.stringContaining('December'),
      expect.stringContaining('November'),
    ]);
    expect(within(payments).getByText('Not due yet')).toBeInTheDocument();
    const visits = screen.getByRole('heading', { name: 'Visits' }).closest('section')!;
    expect(visits).toHaveTextContent('14 in the last 30 days · 162 this year');
    expect(visits).toHaveTextContent('Boulder');
    expect(screen.getByText('Dana Bell · (303) 555-0177')).toBeInTheDocument();
  });

  it('the change of plan shows the quote and, once saved, the new plan', async () => {
    const { user, api } = await open({ 'POST /api/members/1/plan': { member: annual, payment: { id: 9, ref: 'Dec 2026 to Dec 2027', dueOn: '2026-12-03', paidOn: '2026-12-03', method: 'card', amountCents: 45396 } } });
    await user.click(await screen.findByRole('button', { name: 'Change plan' }));
    const dialog = screen.getByRole('dialog', { name: 'Change plan' });
    await user.selectOptions(await within(dialog).findByRole('combobox', { name: 'New plan' }), 'Annual Unlimited');
    expect(await within(dialog).findByText('Credit for the days already paid')).toBeInTheDocument();
    expect(within(dialog).getByText('−$45.84')).toBeInTheDocument();
    expect(within(dialog).getByText('Due today').nextElementSibling).toHaveTextContent('$453.96');
    await user.click(within(dialog).getByRole('button', { name: 'Change plan' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { name: 'Plan' }).closest('section')).toHaveTextContent('Annual Unlimited');
    expect(api.sent('POST /api/members/1/plan')[0].body).toEqual({ planId: 2, method: 'card' });
  });

  it('after changing the plan, the members list shows the new plan without a reload', async () => {
    const { user, api } = await open({ 'POST /api/members/1/plan': { member: annual, payment: null } }, '/members');
    await user.click(await screen.findByRole('link', { name: 'Marcus Bell' }));
    await user.click(await screen.findByRole('button', { name: 'Change plan' }));
    const dialog = screen.getByRole('dialog', { name: 'Change plan' });
    await user.selectOptions(await within(dialog).findByRole('combobox', { name: 'New plan' }), 'Annual Unlimited');
    await within(dialog).findByText('Credit for the days already paid');
    await user.click(within(dialog).getByRole('button', { name: 'Change plan' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(within(screen.getByRole('navigation', { name: 'Sections' })).getByRole('link', { name: 'Members' }));
    const row = (await screen.findByRole('link', { name: 'Marcus Bell' })).closest('tr')!;
    expect(row).toHaveTextContent('Annual Unlimited');
    expect(row).toHaveTextContent('Dec 3, 2027');
    expect(api.sent('GET /api/members')).toHaveLength(1);
  });

  it('freezes after asking the dates, and shows the server\'s error under the last day', async () => {
    const { user } = await open({ 'POST /api/members/1/freeze': () => refusal(422, 'Check the highlighted fields', { fields: { until: 'A freeze lasts at least 7 days' } }) });
    await user.click(await screen.findByRole('button', { name: 'Freeze' }));
    const dialog = screen.getByRole('dialog', { name: 'Freeze the membership?' });
    expect(dialog).toHaveTextContent('A freeze lasts from 7 days to 3 months');
    await user.click(within(dialog).getByRole('button', { name: 'Freeze' }));
    expect(await within(dialog).findByText('A freeze lasts at least 7 days')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Do not freeze' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('asks before canceling and says until when the access lasts', async () => {
    const canceled = { ...MARCUS_PROFILE.member, status: 'canceled', canceledOn: '2026-12-03', cancelReason: 'Moving away' };
    const { user, api } = await open({ 'POST /api/members/1/cancel': { member: canceled } });
    await user.click(await screen.findByRole('button', { name: 'Cancel membership' }));
    const dialog = screen.getByRole('dialog', { name: 'Cancel the membership?' });
    expect(dialog).toHaveTextContent('Marcus Bell keeps access until Dec 31, 2026');
    expect(api.sent('POST /api/members/1/cancel')).toHaveLength(0);
    await user.click(within(dialog).getByRole('button', { name: 'Cancel membership' }));
    expect(await screen.findByText('Canceled')).toBeInTheDocument();
    expect(screen.getByText('Moving away')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancel membership' })).not.toBeInTheDocument();
  });

  it('saves a change of the contact', async () => {
    const changed = { ...MARCUS_PROFILE.member, phone: '(303) 555-0150' };
    const { user, api } = await open({ 'PUT /api/members/1': { member: changed } });
    await user.click(await screen.findByRole('button', { name: 'Edit' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit contact' });
    const phone = within(dialog).getByRole('textbox', { name: 'Phone' });
    expect(phone).toHaveAttribute('inputmode', 'tel');
    await user.clear(phone);
    await user.type(phone, '3035550150');
    expect(phone).toHaveValue('(303) 555-0150');
    await user.click(within(dialog).getByRole('button', { name: 'Save contact' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByText('(303) 555-0150')).toBeInTheDocument();
    expect(api.sent('PUT /api/members/1')[0].body).toMatchObject({ firstName: 'Marcus', lastName: 'Bell', phone: '(303) 555-0150' });
  });

  it('says so when the contact cannot be saved', async () => {
    const { user } = await open({ 'PUT /api/members/1': () => refusal(409, 'A member already has this e-mail') });
    await user.click(await screen.findByRole('button', { name: 'Edit' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit contact' });
    await user.click(within(dialog).getByRole('button', { name: 'Save contact' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('A member already has this e-mail');
  });

  it('shows the error when the profile cannot be loaded', async () => {
    await open({ 'GET /api/members/1': () => refusal(404, 'There is no member with this number') });
    expect(await screen.findByRole('alert')).toHaveTextContent('There is no member with this number');
  });
});
