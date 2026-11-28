const TIME_ZONE = 'America/Denver';

// $1,284.60
export function formatMoney(cents) {
  const dollars = Math.floor(cents / 100);
  const rest = String(cents % 100).padStart(2, '0');
  return '$' + String(dollars).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + rest;
}

export function formatDate(value) {
  return new Date(value + 'T12:00:00Z');
}

// Dec 3, 2026
export function formatDay(day) {
  return formatDate(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

// Thursday, December 3, 2026
export function formatLongDay(day) {
  return formatDate(day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

// 5:42 PM, on the clocks of the gyms
export function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TIME_ZONE });
}

// Dec 3, 5:42 PM, on the clocks of the gyms
export function formatDayTime(iso) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: TIME_ZONE });
}
