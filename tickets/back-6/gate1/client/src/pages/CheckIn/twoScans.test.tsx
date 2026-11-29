import { act, renderHook, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FACTS, NOW, mockApi } from '../../test/mockApi.ts';
import type { MockRequest } from '../../test/mockApi.ts';
import { renderApp } from '../../test/renderApp';
import { usePresent } from './usePresent.ts';
import { useScanner } from './useScanner.ts';

describe('two members at the turnstile, one right after the other', () => {
  const loaded = async () => {
    mockApi({ 'GET /api/checkins/now': NOW });
    const hook = renderHook(() => usePresent(1));
    await waitFor(() => expect(hook.result.current.now).not.toBeNull());
    return hook;
  };

  it('two entries in a row add two to the count', async () => {
    const { result } = await loaded();
    act(() => {
      result.current.entered();
      result.current.entered();
    });
    expect(result.current.now).toMatchObject({ present: 39, checkinsToday: 216 });
  });

  it('an entry and an exit in a row leave the count as it was', async () => {
    const { result } = await loaded();
    act(() => {
      result.current.entered();
      result.current.left();
    });
    expect(result.current.now).toMatchObject({ present: 37, checkinsToday: 215 });
  });

  it('the reader always calls the newest callback the screen gave it', async () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ onScan }) => useScanner(onScan), { initialProps: { onScan: first } });
    rerender({ onScan: second });
    await userEvent.setup().keyboard('TG-300002{Enter}');
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('TG-300002');
  });

  it('the screen counts two tags read in a row as two members in', async () => {
    const lookup = (request: MockRequest) => ({ members: Object.values(FACTS).filter((member) => member.keyTag === request.query.get('q')) });
    const visit = (request: MockRequest) => {
      const { memberId, locationId } = request.body as { memberId: number; locationId: number };
      return new Response(JSON.stringify({ visit: { id: 500 + memberId, memberId, locationId, day: '2026-12-03', checkedInAt: '2026-12-04T00:42:00.000Z', checkedOutAt: null }, visitsLeft: null, alreadyHere: false }), { status: 201 });
    };
    const { user, api } = await renderApp('/', { location: 1, routes: { 'GET /api/checkins/lookup': lookup, 'GET /api/checkins/now': NOW, 'POST /api/checkins': visit } });
    const present = () => within(screen.getByRole('region', { name: 'In the gym now' })).getByTestId('present').textContent;
    await waitFor(() => expect(present()).toBe('37'));
    await user.keyboard('TG-204817{Enter}');
    await screen.findByText('Marcus Bell is in.');
    await user.keyboard('TG-300002{Enter}');
    await screen.findByText('Grace Okafor is in.');
    expect(present()).toBe('39');
    expect(api.sent('POST /api/checkins')).toHaveLength(2);
  });
});
