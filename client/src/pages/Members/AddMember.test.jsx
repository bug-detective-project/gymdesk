import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ANNUAL_QUOTE, MONTHLY_QUOTE, PLANS, refusal } from '../../test/mockApi';
import { renderApp } from '../../test/renderApp';

describe('the Add member screen', () => {
  const quote = (request) => (request.query.get('planId') === '2' ? ANNUAL_QUOTE : MONTHLY_QUOTE);
  const open = (routes = {}) =>
    renderApp('/members/new', {
      routes: { 'GET /api/plans': { plans: PLANS.filter((plan) => !plan.archived) }, 'GET /api/members/quote': quote, 'GET /api/members': { members: [] }, ...routes },
    });
  const fill = async (user, lastName = 'Reyes') => {
    await user.type(screen.getByRole('textbox', { name: 'First name' }), 'Jordan');
    if (lastName) {
      await user.type(screen.getByRole('textbox', { name: 'Last name' }), lastName);
    }
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'jordan.reyes@example.com');
  };

  it('shows the first payment of the chosen plan', async () => {
    const { user } = await open();
    const plan = await screen.findByRole('combobox', { name: 'Plan' });
    const dueToday = async () => (await screen.findByText('Due today')).nextElementSibling;
    expect(await screen.findByText('Monthly Unlimited')).toBeInTheDocument();
    expect(await dueToday()).toHaveTextContent('$49.00');
    await user.selectOptions(plan, 'Annual Unlimited · $499.80 a year');
    expect(await screen.findByText('12 months at $49.00')).toBeInTheDocument();
    expect(screen.getByText('−$88.20')).toBeInTheDocument();
    expect(await dueToday()).toHaveTextContent('$499.80');
    expect(screen.getByText('Dec 2, 2027')).toBeInTheDocument();
  });

  it('offers only the plans on sale and the three locations', async () => {
    await open();
    const plan = await screen.findByRole('combobox', { name: 'Plan' });
    await waitFor(() => expect(plan.querySelectorAll('option')).toHaveLength(5));
    expect(Array.from(screen.getByRole('combobox', { name: 'Home location' }).querySelectorAll('option')).map((option) => option.textContent)).toEqual(['Denver LoDo', 'Boulder', 'Fort Collins']);
  });

  it('shows the server\'s error under the last name, and the first name stays in place', async () => {
    const { user } = await open({ 'POST /api/members': () => refusal(422, 'Check the highlighted fields', { fields: { lastName: 'Enter the last name' } }) });
    await screen.findByRole('combobox', { name: 'Plan' });
    await fill(user, '');
    await user.click(screen.getByRole('button', { name: 'Add member' }));
    const lastName = await screen.findByRole('textbox', { name: 'Last name' });
    await waitFor(() => expect(lastName).toHaveAttribute('aria-invalid', 'true'));
    expect(lastName).toHaveAccessibleDescription('Enter the last name');
    // The neighbor keeps what was typed and gets no message of its own.
    expect(screen.getByRole('textbox', { name: 'First name' })).toHaveValue('Jordan');
    expect(screen.getByRole('textbox', { name: 'First name' })).not.toHaveAttribute('aria-invalid');
    expect(screen.getByTestId('location')).toHaveTextContent('/members/new');
  });

  it('goes to the new member\'s profile after saving', async () => {
    const { user, api } = await open({
      'POST /api/members': () => new Response(JSON.stringify({ member: { id: 81, firstName: 'Jordan', lastName: 'Reyes' }, payment: { id: 500, amountCents: 4900 } }), { status: 201 }),
    });
    await screen.findByRole('combobox', { name: 'Plan' });
    await fill(user);
    const phone = screen.getByRole('textbox', { name: 'Phone' });
    expect(phone).toHaveAttribute('inputmode', 'tel');
    await user.type(phone, '720x5550199');
    expect(phone).toHaveValue('(720) 555-0199');
    await user.click(screen.getByRole('button', { name: 'Add member' }));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/members/81'));
    expect(api.sent('POST /api/members')[0].body).toEqual({
      firstName: 'Jordan',
      lastName: 'Reyes',
      email: 'jordan.reyes@example.com',
      phone: '(720) 555-0199',
      birthday: '',
      homeLocationId: 1,
      planId: 1,
      method: 'card',
    });
  });
});
