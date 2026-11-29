/**
 * A plan is monthly, annual or a pack of visits, written one way only. Older rows were typed by
 * hand ("Annual", "ANNUAL ", "yearly"): they are repaired here, and the column refuses anything
 * else from now on.
 */
export async function up(knex) {
  await knex.raw(`update plans set kind = lower(btrim(kind)) where kind <> lower(btrim(kind))`);
  await knex.raw(`update plans set kind = 'annual' where kind = 'yearly'`);
  await knex.raw(`alter table plans add constraint plans_kind_check check (kind in ('monthly', 'annual', 'pack'))`);
}

export async function down(knex) {
  await knex.raw('alter table plans drop constraint plans_kind_check');
}
