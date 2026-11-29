import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PLANS, refusal } from '../../test/mockApi';
import { renderApp } from '../../test/renderApp';

describe('the Plans screen', () => {
  const open = (routes = {}) => renderApp('/plans', { routes: { 'GET /api/plans': { plans: PLANS }, ...routes } });
  const card = (name) => screen.getByRole('heading', { name, level: 2 }).closest('article');

  it('shows the plans on sale and the archived ones after them', async () => {
    await open();
    expect(await screen.findByRole('heading', { name: 'Plans', level: 1 })).toBeInTheDocument();
    await screen.findByRole('heading', { name: 'Monthly Unlimited' });
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'Monthly Unlimited',
      'Annual Unlimited',
      'Student Monthly',
      '10-Visit Pack',
      'Day Pass',
      'Founders Monthly',
      'Founders Annual',
    ]);
    expect(within(card('Monthly Unlimited')).getByText('33')).toBeInTheDocument();
    expect(within(card('Founders Monthly')).getByText('Archived')).toBeInTheDocument();
    expect(within(card('Founders Monthly')).getByRole('button', { name: 'Restore' })).toBeInTheDocument();
  });

  it('shows the annual price with its discount, and a pack with its visits', async () => {
    await open();
    await screen.findByRole('heading', { name: 'Annual Unlimited' });
    expect(card('Annual Unlimited')).toHaveTextContent('$499.80 a year');
    expect(card('Annual Unlimited')).toHaveTextContent('15% off');
    expect(card('Monthly Unlimited')).toHaveTextContent('$49.00 a month');
    expect(card('10-Visit Pack')).toHaveTextContent('$130.00 for 10 visits');
    expect(card('Day Pass')).toHaveTextContent('$18.00 for 1 visit');
  });

  it('opens the form with the plan\'s values', async () => {
    const { user } = await open();
    await screen.findByRole('heading', { name: 'Annual Unlimited' });
    await user.click(within(card('Annual Unlimited')).getByRole('button', { name: 'Edit' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit plan' });
    expect(within(dialog).getByRole('textbox', { name: 'Name' })).toHaveValue('Annual Unlimited');
    expect(within(dialog).getByRole('combobox', { name: 'Kind' })).toHaveValue('annual');
    // Thirteen members are on this plan: its kind cannot change under them.
    expect(within(dialog).getByRole('combobox', { name: 'Kind' })).toBeDisabled();
    expect(within(dialog).getByRole('textbox', { name: 'Monthly price' })).toHaveValue('$49.00');
    expect(within(dialog).getByRole('textbox', { name: 'Annual discount (%)' })).toHaveValue('15');
    expect(within(dialog).getByText('Charged $499.80 a year')).toBeInTheDocument();
    expect(within(dialog).queryByRole('textbox', { name: 'Visits in the pack' })).not.toBeInTheDocument();
  });

  it('saves a change of price and shows it on the card', async () => {
    const { user, api } = await open({ 'PUT /api/plans/1': { plan: { ...PLANS[0], priceCents: 5200 } } });
    await screen.findByRole('heading', { name: 'Monthly Unlimited' });
    await user.click(within(card('Monthly Unlimited')).getByRole('button', { name: 'Edit' }));
    const price = screen.getByRole('textbox', { name: 'Price' });
    await user.clear(price);
    await user.type(price, '5200');
    await user.click(screen.getByRole('button', { name: 'Save plan' }));
    expect(await screen.findByText('$52.00')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.sent('PUT /api/plans/1')[0].body).toMatchObject({ name: 'Monthly Unlimited', kind: 'monthly', priceCents: 5200 });
  });

  it('shows the discount only for an annual plan and the visits only for a pack', async () => {
    const { user } = await open();
    await user.click(await screen.findByRole('button', { name: 'New plan' }));
    const dialog = screen.getByRole('dialog', { name: 'New plan' });
    const fields = () => within(dialog).getAllByRole('textbox').map((field) => field.getAttribute('name'));
    expect(fields()).toEqual(['name', 'price', 'description']);
    await user.selectOptions(within(dialog).getByRole('combobox', { name: 'Kind' }), 'annual');
    expect(fields()).toEqual(['name', 'price', 'discount', 'description']);
    await user.selectOptions(within(dialog).getByRole('combobox', { name: 'Kind' }), 'pack');
    expect(fields()).toEqual(['name', 'price', 'visits', 'validMonths', 'description']);
  });

  it('masks the price as it is typed: digits only, filled from the cents', async () => {
    const { user, api } = await open({ 'POST /api/plans': { plan: { ...PLANS[0], id: 99, name: 'Weekend Monthly', priceCents: 123450 } } });
    await user.click(await screen.findByRole('button', { name: 'New plan' }));
    const price = screen.getByRole('textbox', { name: 'Price' });
    expect(price).toHaveAttribute('inputmode', 'numeric');
    await user.type(price, '4');
    expect(price).toHaveValue('$0.04');
    await user.type(price, '9a.,-');
    expect(price).toHaveValue('$0.49');
    await user.type(price, '00');
    expect(price).toHaveValue('$49.00');
    await user.type(price, '{Backspace}');
    expect(price).toHaveValue('$4.90');
    await user.clear(price);
    expect(price).toHaveValue('');
    await user.type(price, '123450');
    expect(price).toHaveValue('$1,234.50');
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Weekend Monthly');
    await user.type(screen.getByRole('textbox', { name: 'Description' }), 'Saturdays and Sundays');
    await user.click(screen.getByRole('button', { name: 'Save plan' }));
    expect(api.sent('POST /api/plans')[0].body).toMatchObject({ name: 'Weekend Monthly', priceCents: 123450 });
  });

  it('shows the server\'s error under the description', async () => {
    const { user } = await open({
      'POST /api/plans': () => refusal(422, 'Check the highlighted fields', { fields: { description: 'Enter a description: it is what the desk reads to the member' } }),
    });
    await user.click(await screen.findByRole('button', { name: 'New plan' }));
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Weekend Monthly');
    await user.type(screen.getByRole('textbox', { name: 'Price' }), '2900');
    await user.click(screen.getByRole('button', { name: 'Save plan' }));
    const description = await screen.findByRole('textbox', { name: 'Description' });
    expect(description).toHaveAttribute('aria-invalid', 'true');
    expect(description).toHaveAccessibleDescription('Enter a description: it is what the desk reads to the member');
    expect(screen.getByRole('dialog', { name: 'New plan' })).toBeInTheDocument();
  });

  it('asks before archiving and says how many members keep the plan', async () => {
    const { user, api } = await open({ 'POST /api/plans/2/archive': { plan: { ...PLANS[1], archived: true } } });
    await screen.findByRole('heading', { name: 'Annual Unlimited' });
    await user.click(within(card('Annual Unlimited')).getByRole('button', { name: 'Archive Annual Unlimited' }));
    const dialog = screen.getByRole('dialog', { name: 'Archive the plan?' });
    expect(dialog).toHaveTextContent('The 13 members who have Annual Unlimited keep it');
    expect(api.sent('POST /api/plans/2/archive')).toHaveLength(0);
    await user.click(within(dialog).getByRole('button', { name: 'Archive plan' }));
    expect(await within(card('Annual Unlimited')).findByText('Archived')).toBeInTheDocument();
  });

  it('says so when a plan cannot be archived, and keeps asking', async () => {
    const { user } = await open({ 'POST /api/plans/2/archive': () => refusal(500, 'Something went wrong on the server') });
    await screen.findByRole('heading', { name: 'Annual Unlimited' });
    await user.click(within(card('Annual Unlimited')).getByRole('button', { name: 'Archive Annual Unlimited' }));
    const dialog = screen.getByRole('dialog', { name: 'Archive the plan?' });
    await user.click(within(dialog).getByRole('button', { name: 'Archive plan' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Something went wrong on the server');
    expect(screen.getByRole('dialog', { name: 'Archive the plan?' })).toBeInTheDocument();
  });

  it('shows the yearly price the server worked out, and says so once the price is being changed', async () => {
    const { user } = await open();
    await screen.findByRole('heading', { name: 'Annual Unlimited' });
    await user.click(within(card('Annual Unlimited')).getByRole('button', { name: 'Edit' }));
    expect(screen.getByText('Charged $499.80 a year')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Monthly price' }), '9');
    expect(screen.queryByText('Charged $499.80 a year')).not.toBeInTheDocument();
    expect(screen.getByText('The yearly price is worked out when the plan is saved')).toBeInTheDocument();
  });

  it('says so when the plans cannot be loaded', async () => {
    await open({ 'GET /api/plans': () => refusal(500, 'Something went wrong on the server') });
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong on the server');
  });
});
