/** A membership can be frozen for a while, and the turnstile keeps what it refused. */
export async function up(knex) {
  await knex.schema.alterTable('members', (table) => {
    table.date('frozen_from');
    table.date('frozen_until');
  });
  await knex.schema.createTable('denied_checkins', (table) => {
    table.increments('id');
    table.integer('member_id').notNullable().references('members.id');
    table.integer('loc_id').notNullable().references('locations.id');
    table.text('reason').notNullable();
    table.timestamp('at', { useTz: true }).notNullable();
    table.index(['loc_id', 'at'], 'denied_checkins_location_idx');
  });
}

export async function down(knex) {
  await knex.schema.dropTable('denied_checkins');
  await knex.schema.alterTable('members', (table) => {
    table.dropColumn('frozen_from');
    table.dropColumn('frozen_until');
  });
}
