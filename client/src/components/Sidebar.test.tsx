import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { refusal } from '../test/mockApi.ts';
import { renderApp } from '../test/renderApp';

describe('the sidebar and the top bar', () => {
  it('marks the section of the current route', async () => {
    await renderApp('/members');
    const nav = screen.getByRole('navigation', { name: 'Sections' });
    expect(within(nav).getByRole('link', { name: 'Members' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: 'Check-in' })).not.toHaveAttribute('aria-current');
    expect(within(nav).getAllByRole('link').map((link) => link.textContent)).toEqual(['Check-in', 'Members', 'Plans', 'Billing', 'Reports']);
  });

  it('goes to another section', async () => {
    const { user } = await renderApp('/');
    await user.click(screen.getByRole('link', { name: 'Plans' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/plans');
  });

  it('opens and closes the menu with the keyboard', async () => {
    const { user } = await renderApp('/');
    const button = screen.getByRole('button', { name: 'Menu' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    button.focus();
    await user.keyboard('{Enter}');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();
  });

  it('closes the menu when a section is chosen', async () => {
    const { user } = await renderApp('/');
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    await user.click(screen.getByRole('link', { name: 'Billing' }));
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('says the day is unknown when the server does not give it', async () => {
    await renderApp('/', { routes: { 'GET /api/today': () => refusal(500, 'Something went wrong on the server') } });
    expect(await screen.findByText('Day unavailable')).toBeInTheDocument();
  });

  it('shows the day of the gyms and lets the desk choose the location', async () => {
    const { user, store } = await renderApp('/');
    expect(await screen.findByText('Thursday, December 3, 2026')).toBeInTheDocument();
    const location = await screen.findByRole('combobox', { name: 'Location' });
    expect(within(location).getAllByRole('option').map((option) => option.textContent)).toEqual(['Denver LoDo', 'Boulder', 'Fort Collins', 'All locations']);
    await user.selectOptions(location, 'Boulder');
    expect(store.getState().location.id).toBe(2);
  });
});
