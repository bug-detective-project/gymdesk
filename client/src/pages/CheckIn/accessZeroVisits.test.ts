import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FACTS, NOW } from '../../test/mockApi.ts';
import type { MockRequest } from '../../test/mockApi.ts';
import { renderApp } from '../../test/renderApp';
import { verdictFor } from './access.ts';
import type { Facts } from './types.ts';

const TODAY = '2026-12-03';
const of = (base: unknown, changes: Partial<Facts> = {}) => ({ ...(base as Facts), ...changes });

describe('a pack with no visits left at the turnstile', () => {
  it('is refused, and zero is not the same as no limit', () => {
    expect(verdictFor(of(FACTS.luis), TODAY)).toEqual({
      allowed: false,
      title: '10-Visit Pack · no visits left',
      detail: 'The turnstile stays closed until a new pack or a plan is paid.',
    });
    expect(verdictFor(of(FACTS.luis, { visitsLeft: 0 }), TODAY).allowed).toBe(false);
    expect(verdictFor(of(FACTS.marcus, { visitsLeft: null }), TODAY).allowed).toBe(true);
  });

  it('lets the member back in on the day the last visit was used', () => {
    expect(verdictFor(of(FACTS.luis, { visitedToday: true }), TODAY)).toMatchObject({ allowed: true, title: '10-Visit Pack · already in today' });
  });

  const lookup = (request: MockRequest) => {
    const q = (request.query.get('q') ?? '').toLowerCase();
    return { members: Object.values(FACTS).filter((member) => member.keyTag.toLowerCase() === q) };
  };
  const open = (path = '/') => renderApp(path, { location: 1, routes: { 'GET /api/checkins/lookup': lookup, 'GET /api/checkins/now': NOW, 'POST /api/checkins': { visit: null } } });
  const answer = () => screen.getByRole('region', { name: 'Answer' });

  it('the screen shows Denied for Luis and offers a new pack, not the check-in', async () => {
    await open('/?q=TG-300003');
    expect(await screen.findByRole('heading', { name: 'Luis Herrera' })).toBeInTheDocument();
    expect(answer()).toHaveTextContent('Denied');
    expect(answer()).toHaveTextContent('10-Visit Pack · no visits left');
    expect(within(answer()).getByRole('link', { name: 'Sell a new pack' })).toHaveAttribute('href', '/billing?pay=3');
    expect(within(answer()).queryByRole('button', { name: 'Check in' })).not.toBeInTheDocument();
  });

  it('a tag read at the turnstile for Luis checks nobody in', async () => {
    const { user, api } = await open();
    await waitFor(() => expect(within(screen.getByRole('region', { name: 'In the gym now' })).getByTestId('present').textContent).toBe('37'));
    await user.keyboard('TG-300003{Enter}');
    expect(await screen.findByRole('heading', { name: 'Luis Herrera' })).toBeInTheDocument();
    expect(answer()).toHaveTextContent('Denied');
    expect(api.sent('POST /api/checkins')).toHaveLength(0);
  });
});
