import { Link } from 'react-router';
import { Icon } from '../../components/Icon.tsx';
import { hourRange, plural } from '../../utils/text.ts';
import type { LocationNow } from './types.ts';

/** How full the gym is now, what the turnstile did today and what needs the desk. */
export function PresentTile({ now, locationName }: { now: LocationNow; locationName: string }) {
  const share = Math.min(100, Math.round((now.present / Math.max(1, now.capacity)) * 100));
  return (
    <>
      <section className="card tile pop" aria-label="In the gym now">
        <p className="k">
          <Icon name="users" />
          In the gym now
        </p>
        <p className="v num" data-testid="present">
          {now.present}
        </p>
        <p className="d">
          of {now.capacity} · {locationName}
        </p>
        <div className="meter" aria-hidden="true">
          <i style={{ width: `${share}%` }} />
        </div>
      </section>
      <section className="card tile">
        <p className="k">
          <Icon name="login" />
          Check-ins today
        </p>
        <p className="v num">{now.checkinsToday}</p>
        <p className="d">
          {now.deniedToday} denied{now.busiestHour ? ` · busiest hour ${hourRange(now.busiestHour.hour)}` : ''}
        </p>
      </section>
      <section className="card">
        <header>
          <h2>Needs attention</h2>
        </header>
        <ul className="list">
          <li>
            <span>
              <b>{plural(now.attention.overdueDeniedToday, 'payment overdue', 'payments overdue')}</b>
              <br />
              <span className="muted small">Members who tried to check in today</span>
            </span>
            <Link className="btn sm" to="/billing">
              Open
            </Link>
          </li>
          <li>
            <span>
              <b>{plural(now.attention.packsWithOneVisit, 'pack with 1 visit left', 'packs with 1 visit left')}</b>
              <br />
              <span className="muted small">Offer a renewal at the desk</span>
            </span>
            <Link className="btn sm" to="/members">
              Open
            </Link>
          </li>
        </ul>
      </section>
    </>
  );
}
