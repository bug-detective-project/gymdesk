import { today } from '../clock.js';
import { closeDatabase } from '../db/knex.js';
import { resetDatabase } from '../db/migrations.js';

// npm run db:reset: the sample chain again, from the first migration.
await resetDatabase(today());
await closeDatabase();
console.log('The database is the sample chain again.');
