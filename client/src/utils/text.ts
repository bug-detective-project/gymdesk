/** "1 visit", "13 days": a count with the word in the right number. */
export function plural(count: number, one: string, many: string): string {
  return count === 1 ? `1 ${one}` : `${count} ${many}`;
}

/** An hour of the day as the range it covers: 6 is "6 to 7 AM", 11 is "11 AM to 12 PM". */
export function hourRange(hour: number): string {
  const name = (value: number) => ({ number: value % 12 === 0 ? 12 : value % 12, half: value % 24 < 12 ? 'AM' : 'PM' });
  const from = name(hour);
  const to = name(hour + 1);
  return from.half === to.half ? `${from.number} to ${to.number} ${to.half}` : `${from.number} ${from.half} to ${to.number} ${to.half}`;
}

/** How long a visit lasted: "52 min", "1 h 08 min". */
export function stayText(minutes: number): string {
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min` : `${minutes} min`;
}

/**
 * A US phone written as it is typed: the digits only, at most ten (a leading country code 1 is
 * dropped), shaped as "(303) 555-0142". A partial number keeps its shape: "(303) 55".
 */
export function maskPhone(text: string): string {
  let digits = text.replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('1')) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);
  if (digits.length === 0) {
    return '';
  }
  if (digits.length <= 3) {
    return `(${digits}`;
  }
  if (digits.length <= 6) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  }
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}
