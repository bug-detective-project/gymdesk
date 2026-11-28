import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NOW, mockApi, refusal } from '../../test/mockApi.ts';
import { usePresent } from './usePresent.ts';

describe('who is in the gym now', () => {
  const loaded = async (routes = {}) => {
    const api = mockApi({ 'GET /api/checkins/now': NOW, ...routes });
    const hook = renderHook(() => usePresent(1));
    await waitFor(() => expect(hook.result.current.now).not.toBeNull());
    return { ...hook, api };
  };

  it('loads the count of the location', async () => {
    const { result, api } = await loaded();
    expect(result.current.now).toMatchObject({ present: 37, capacity: 120, checkinsToday: 214 });
    expect(api.sent('GET /api/checkins/now')[0].query.get('locationId')).toBe('1');
  });

  it('two entries in a row add two', async () => {
    const { result } = await loaded();
    act(() => {
      result.current.entered();
      result.current.entered();
    });
    expect(result.current.now).toMatchObject({ present: 39, checkinsToday: 216 });
  });

  it('an entry and an exit leave the count as it was', async () => {
    const { result } = await loaded();
    act(() => {
      result.current.entered();
      result.current.left();
    });
    expect(result.current.now).toMatchObject({ present: 37, checkinsToday: 215 });
  });

  it('asks nothing while no location is chosen, and says why the count failed', async () => {
    const api = mockApi({ 'GET /api/checkins/now': () => refusal(500, 'Something went wrong on the server') });
    const none = renderHook(() => usePresent('all'));
    expect(none.result.current.now).toBeNull();
    expect(api.calls).toHaveLength(0);
    const failing = renderHook(() => usePresent(2));
    await waitFor(() => expect(failing.result.current.error).toBe('Something went wrong on the server'));
  });
});
