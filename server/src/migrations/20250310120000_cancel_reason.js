/** Why a member left, as the desk heard it. */
export async function up(knex) {
  await knex.schema.alterTable('members', (table) => {
    table.text('cancel_reason');
  });
}

export async function down(knex) {
  await knex.schema.alterTable('members', (table) => {
    table.dropColumn('cancel_reason');
  });
}
