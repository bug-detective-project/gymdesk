const DAY = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const LONG_DAY = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const TIME = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Denver' });
const noon = (day: string) => new Date(`${day}T12:00:00Z`);

/** Cents as dollars: 4900 is $49.00. */
export function formatMoney(cents: number): string {
  return `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Nov 20 */
export const shortDay = (day: string): string => DAY.format(noon(day));

/** Mar 14, 2023 */
export const longDay = (day: string): string => LONG_DAY.format(noon(day));

/** 5:42 PM, on the clocks of the gyms. */
export const timeOf = (moment: string): string => TIME.format(new Date(moment));
