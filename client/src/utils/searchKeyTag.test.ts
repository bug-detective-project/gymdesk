import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MEMBERS, PLANS } from '../test/mockApi.ts';
import { renderApp } from '../test/renderApp';
import { matches } from './search.ts';

const found = (text: string) => MEMBERS.filter((member) => matches(member, text)).map((member) => member.lastName);

describe('searching the members by key tag', () => {
  it('finds a member by the whole key tag and by part of it', () => {
    expect(found('TG-204817')).toEqual(['Bell']);
    expect(found('204817')).toEqual(['Bell']);
    expect(found('tg204817')).toEqual(['Bell']);
  });

  it('the Members screen finds Marcus Bell by his key tag', async () => {
    const { user } = await renderApp('/members', { location: 'all', routes: { 'GET /api/members': { members: MEMBERS }, 'GET /api/plans': { plans: PLANS } } });
    await screen.findByRole('link', { name: 'Marcus Bell' });
    await user.type(screen.getByRole('searchbox', { name: 'Search members' }), 'TG-204817');
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows.map((row) => within(row).getAllByRole('link')[0].textContent)).toEqual(['Marcus Bell']);
  });
});
