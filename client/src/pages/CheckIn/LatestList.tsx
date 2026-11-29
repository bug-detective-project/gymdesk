import { Badge } from '../../components/Badge.tsx';
import type { Tone } from '../../components/Badge.tsx';
import { Icon } from '../../components/Icon.tsx';
import type { IconName } from '../../components/Icon.tsx';
import { timeOf } from './format.ts';
import type { LatestEvent } from './types.ts';

const KINDS: Record<LatestEvent['kind'], { label: string; tone: Tone; icon: IconName }> = {
  in: { label: 'In', tone: 'ok', icon: 'login' },
  out: { label: 'Out', tone: 'neutral', icon: 'logout' },
  denied: { label: 'Denied', tone: 'danger', icon: 'xcircle' },
};

/** The last things the turnstile of this location did today, the newest first. */
export function LatestList({ events }: { events: LatestEvent[] }) {
  return (
    <section className="card">
      <header>
        <h2 id="latest-title">Latest at this location</h2>
        <Badge>Today</Badge>
      </header>
      <ul className="list" aria-labelledby="latest-title">
        {events.map((event) => (
          <li key={event.id}>
            <span>
              <b>{event.name}</b>
              <br />
              <span className="muted small">{event.plan}</span>
            </span>
            <span className="right">
              <Badge tone={KINDS[event.kind].tone}>
                <Icon name={KINDS[event.kind].icon} />
                {KINDS[event.kind].label}
              </Badge>
              <br />
              <span className="muted small num">{timeOf(event.at)}</span>
            </span>
          </li>
        ))}
        {events.length === 0 && <li className="muted">Nothing yet today.</li>}
      </ul>
    </section>
  );
}
