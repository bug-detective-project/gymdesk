const DOLLARS = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Cents as dollars: 49980 is $499.80, and -8820 is −$88.20, with a real minus sign. */
export function formatMoney(cents: number): string {
  const text = DOLLARS.format(Math.abs(cents) / 100);
  return cents < 0 ? `−${text}` : text;
}
