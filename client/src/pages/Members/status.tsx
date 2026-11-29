import { Badge } from '../../components/Badge.tsx';

const days = (count: number) => (count === 1 ? '1 day' : `${count} days`);

/** The state of a membership as a badge: Active, Overdue 13 days, Frozen. */
export function StatusBadge({ status, daysLate = 0 }: { status?: string; daysLate?: number }) {
  switch (status) {
    case 'active':
      return <Badge tone="ok">Active</Badge>;
    case 'grace':
      return <Badge tone="warn">In grace · {days(daysLate)}</Badge>;
    case 'overdue':
      return <Badge tone="danger">Overdue {days(daysLate)}</Badge>;
    case 'frozen':
      return <Badge tone="info">Frozen</Badge>;
    case 'no_visits':
      return <Badge tone="warn">No visits left</Badge>;
    default:
      return <Badge>Canceled</Badge>;
  }
}
