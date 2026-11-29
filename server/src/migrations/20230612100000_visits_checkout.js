// A visit gets the moment the member left and the day it counts on (the day in Denver), which is
// what the attendance report groups by.
export async function up(knex) {
  await knex.schema.alterTable('visits', (table) => {
    table.timestamp('checked_out_at', { useTz: true });
    table.date('day');
  });
  await knex.raw(`update visits set day = (checked_in_at at time zone 'America/Denver')::date`);
  await knex.schema.alterTable('visits', (table) => {
    table.date('day').notNullable().alter();
    table.index(['member_id', 'day'], 'visits_member_day_idx');
    table.index(['loc_id', 'day'], 'visits_location_day_idx');
  });
}

export async function down(knex) {
  await knex.schema.alterTable('visits', (table) => {
    table.dropIndex(['member_id', 'day'], 'visits_member_day_idx');
    table.dropIndex(['loc_id', 'day'], 'visits_location_day_idx');
    table.dropColumn('checked_out_at');
    table.dropColumn('day');
  });
}
