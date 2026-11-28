/** One cell of a CSV file: quoted when it holds a comma, a quote or a line break. */
function cell(value) {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** A CSV file: the header and one line for each row, as spreadsheets expect it. */
export function toCsv(header, rows) {
  return [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
}

/** Cents as an amount a spreadsheet reads as a number: 4900 is 49.00. */
export function amount(cents) {
  return (cents / 100).toFixed(2);
}
