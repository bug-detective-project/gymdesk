import { describe, expect, it } from 'vitest';
import { useApi } from './test/api.js';

describe('the API', () => {
  const api = useApi();

  it('answers GET /api/today with the fixed day', async () => {
    const answer = await api.get('/api/today');
    expect(answer.status).toBe(200);
    expect(answer.body).toEqual({ today: '2026-12-03', timeZone: 'America/Denver' });
  });

  it('refuses a host that is not local with 403', async () => {
    const answer = await api.get('/api/today', { host: 'gymdesk.example.com' });
    expect(answer.status).toBe(403);
    expect(answer.body).toEqual({ error: 'Forbidden host' });
  });

  it('does not answer the old turnstile route', async () => {
    const answer = await api.post('/api/turnstile/open', { tag: 'TG-204817' });
    expect(answer.status).toBe(404);
  });

  it('answers an unknown /api path with 404 and an error body', async () => {
    const answer = await api.get('/api/nothing-here');
    expect(answer.status).toBe(404);
    expect(answer.body).toEqual({ error: 'Not found' });
  });
});
