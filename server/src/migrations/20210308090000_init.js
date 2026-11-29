import { readFileSync } from 'node:fs';

export function up(knex) {
  const sql = readFileSync(new URL('./sql/2021_init.sql', import.meta.url), 'utf8');
  return knex.raw(sql);
}

export function down(knex) {
  return knex.raw('DROP TABLE visits; DROP TABLE payments; DROP TABLE members; DROP TABLE plans; DROP TABLE locations;');
}
