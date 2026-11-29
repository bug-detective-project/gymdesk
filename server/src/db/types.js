import pg from 'pg';

// A DATE column is a day of the gyms' calendar ('2026-12-03'), never a moment: it is read as text,
// so no time zone ever moves it to the day before.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);
