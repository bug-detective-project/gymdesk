import type { ReactNode } from 'react';
import { formatMoney } from '../utils/money.ts';

export interface PriceLine {
  label: string;
  /** The price of one unit, when the line is a number of them: "12 months at $49.00". */
  unitCents?: number;
  cents: number;
}

interface Props {
  lines: PriceLine[];
  /** What the last line is called: "Due today", "To pay". */
  totalLabel: string;
  totalCents: number;
  /** Lines after the total, as [label, value]. */
  children?: ReactNode;
}

/** What a payment is made of, line by line, and what it adds up to. */
export function PriceLines({ lines, totalLabel, totalCents, children }: Props) {
  return (
    <dl className="kv">
      {lines.map((line) => (
        <div key={line.label} style={{ display: 'contents' }}>
          <dt>{line.unitCents === undefined ? line.label : `${line.label} at ${formatMoney(line.unitCents)}`}</dt>
          <dd className="num">{formatMoney(line.cents)}</dd>
        </div>
      ))}
      <dt>{totalLabel}</dt>
      <dd className="num">{formatMoney(totalCents)}</dd>
      {children}
    </dl>
  );
}
