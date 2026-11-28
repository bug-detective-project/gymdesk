import { createApp } from './app.js';
import { today } from './clock.js';
import { port } from './config.js';
import { isInitialized, resetDatabase } from './db/migrations.js';

// The first start on a new database: create the tables and the sample chain.
if (!(await isInitialized())) {
  await resetDatabase(today());
}

createApp().listen(port, '0.0.0.0', () => {
  console.log(`GymDesk API on http://localhost:${port}`);
});
