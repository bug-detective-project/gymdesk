import express from 'express';
import { TIME_ZONE, today } from './clock.js';
import { HttpError } from './errors.js';
import checkinRoutes from './routes/checkins.js';
import locationRoutes from './routes/locations.js';
import memberRoutes from './routes/members.js';
import paymentRoutes from './routes/payments.js';
import planRoutes from './routes/plans.js';
import reportRoutes from './routes/reports.js';

/**
 * The API of GymDesk. `deps.log` receives the errors nobody planned for; the tests give their own.
 */
export function createApp(deps = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(allowedHost);
  app.use(express.json({ limit: '100kb' }));

  // The day of the gyms: the screens count due days and grace from it.
  app.get('/api/today', (_req, res) => {
    res.json({ today: today(), timeZone: TIME_ZONE });
  });

  app.use('/api', locationRoutes);
  app.use('/api', planRoutes);
  app.use('/api', memberRoutes);
  app.use('/api', paymentRoutes);
  app.use('/api', checkinRoutes);
  app.use('/api', reportRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
  app.use(handleError(deps.log ?? ((line) => console.error(line))));
  return app;
}

/** Hosts the API answers; the port is ignored. */
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * The app runs on the computer of the front desk and only the local client talks to it: a page on
 * the internet that reaches the API through the browser sends another Host, and gets 403.
 */
function allowedHost(req, res, next) {
  const host = req.headers.host ?? '';
  const name = host.startsWith('[') ? host.slice(0, host.indexOf(']') + 1) : host.replace(/:\d+$/, '');
  if (LOCAL_HOSTS.has(name.toLowerCase())) {
    next();
    return;
  }
  res.status(403).json({ error: 'Forbidden host' });
}

/**
 * Turns what a route threw into an answer. The front desk reads the body, so an error nobody
 * planned for goes to the log, and the answer says only that something went wrong.
 */
function handleError(log) {
  return (error, _req, res, _next) => {
    if (error instanceof HttpError) {
      res.status(error.status).json({ error: error.message, ...(error.fields && { fields: error.fields }), ...(error.reason && { reason: error.reason }) });
      return;
    }
    // A body that is not JSON, or too large.
    if (error?.status === 400 || error?.status === 413) {
      res.status(error.status).json({ error: error.status === 400 ? 'The body is not valid JSON' : 'The body is too large' });
      return;
    }
    log(`Unexpected error: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`);
    res.status(500).json({ error: 'Something went wrong on the server' });
  };
}
