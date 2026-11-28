import request from 'supertest';
import { afterEach, beforeEach, vi } from 'vitest';
import { createApp } from '../app.js';

/** The day every server test runs on: the Thursday of the mocks. */
export const TODAY = '2026-12-03';
const HOST = 'localhost:3001';

/**
 * The API on a fixed day. Every request goes with the Host a local client sends, unless the test
 * gives another one.
 */
export function useApi() {
  const api = {
    /** What the server logged about errors nobody planned for. */
    log: [],
    get: (url, options) => send('get', url, undefined, options),
    post: (url, body, options) => send('post', url, body, options),
    put: (url, body, options) => send('put', url, body, options),
  };
  let app;

  function send(method, url, body, options = {}) {
    const pending = request(app)[method](url).set('Host', options.host ?? HOST);
    return body === undefined ? pending : pending.send(body);
  }

  beforeEach(() => {
    vi.stubEnv('GYMDESK_TODAY', TODAY);
    api.log.length = 0;
    app = createApp({ log: (line) => api.log.push(line) });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });
  return api;
}
