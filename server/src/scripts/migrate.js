import { closeDatabase } from '../db/knex.js';
import { migrate } from '../db/migrations.js';

// npm run db:migrate: applies the migrations that are new and keeps the data.
await migrate();
await closeDatabase();
console.log('The database is up to date.');
