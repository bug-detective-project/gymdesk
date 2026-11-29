/**
 * The calendar of the gyms. Dues, grace days, freezes and pack validity count in days
 * ('2026-12-03') of the chain's time zone. GYMDESK_TODAY fixes the day, so a run on any date gives
 * the same due days and the same answers at the turnstile.
 */
export const TIME_ZONE = 'America/Denver';
const DAY_MS = 24 * 60 * 60 * 1000;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const partsFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

/** The date and the time a moment has on the wall clocks of the gyms. */
function wallClock(moment) {
  const parts = Object.fromEntries(partsFormat.formatToParts(moment).map((part) => [part.type, part.value]));
  return { day: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}:${parts.second}` };
}

/** The day of a moment in the chain's time zone, as YYYY-MM-DD. */
export function dayOf(moment) {
  return wallClock(moment).day;
}

/** Today at the gyms. */
export function today(env = process.env) {
  const fixed = env.GYMDESK_TODAY;
  return fixed && DAY.test(fixed) ? fixed : dayOf(new Date());
}

/**
 * This moment. With a fixed day, it is that day at the time the wall clocks of the gyms show now,
 * so a check-in recorded on a fixed day still has an hour.
 */
export function now(env = process.env) {
  const moment = new Date();
  const fixed = env.GYMDESK_TODAY;
  if (!fixed || !DAY.test(fixed)) {
    return moment;
  }
  return momentAt(fixed, wallClock(moment).time);
}

/** The moment the wall clocks of the gyms show a day and a time ('06:15:00'). */
export function momentAt(day, time) {
  // Read the day and the time as if they were UTC, then move by the zone's offset at that moment.
  const guess = new Date(`${day}T${time}Z`);
  const shown = wallClock(guess);
  const offset = guess.getTime() - Date.parse(`${shown.day}T${shown.time}Z`);
  return new Date(guess.getTime() + offset);
}

/** The day n days after (or before, for a negative n) a day. */
export function addDays(day, n) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + n);
  return date.toISOString().slice(0, 10);
}

/** How many days the month of a day has. */
export function daysInMonth(day) {
  const [year, month] = day.split('-').map(Number);
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * The same day n months later. A month that does not have the day gives its last one: January 31
 * plus one month is the last day of February.
 */
export function addMonths(day, n) {
  const [year, month, date] = day.split('-').map(Number);
  const first = new Date(Date.UTC(year, month - 1 + n, 1));
  const firstDay = first.toISOString().slice(0, 10);
  const last = daysInMonth(firstDay);
  return `${firstDay.slice(0, 8)}${String(Math.min(date, last)).padStart(2, '0')}`;
}

/** How many days go from one day to another: 1 from Monday to Tuesday, -1 back. */
export function daysBetween(from, to) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}
