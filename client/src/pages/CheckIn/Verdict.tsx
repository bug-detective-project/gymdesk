import { Link } from 'react-router';
import { Avatar } from '../../components/Avatar.tsx';
import { Icon } from '../../components/Icon.tsx';
import { longDay } from './format.ts';
import type { Facts, Verdict as Answer } from './types.ts';

interface Props {
  facts: Facts;
  verdict: Answer;
  /** The member is in this gym now: the visit of today is open here. */
  here: boolean;
  busy: boolean;
  onCheckIn: () => void;
  onCheckOut: () => void;
}

/** The answer of the turnstile for one member: green or red, why, and what the desk can do next. */
export function Verdict({ facts, verdict, here, busy, onCheckIn, onCheckOut }: Props) {
  const visits = facts.visitsLast30Days === 1 ? '1 visit' : `${facts.visitsLast30Days} visits`;
  return (
    <section className={verdict.allowed ? 'result' : 'result denied'} aria-label="Answer" aria-live="polite">
      <Avatar firstName={facts.firstName} lastName={facts.lastName} size="xl" />
      <div>
        <span className="verdict">
          <Icon name={verdict.allowed ? 'okcircle' : 'xcircle'} />
          {verdict.allowed ? 'Allowed' : 'Denied'}
        </span>
        <h2>
          {facts.firstName} {facts.lastName}
        </h2>
        <p className="why">{verdict.title}</p>
        <p className="muted">
          {verdict.detail} Member since {longDay(facts.joinedOn)} · {visits} in the last 30 days.
        </p>
        <div className="actions">
          {verdict.allowed && !here && (
            <button type="button" className="btn primary" disabled={busy} onClick={onCheckIn}>
              <Icon name="login" />
              Check in
            </button>
          )}
          {here && (
            <button type="button" className="btn" disabled={busy} onClick={onCheckOut}>
              <Icon name="logout" />
              Check out
            </button>
          )}
          {!verdict.allowed && facts.canceledOn === null && (
            <Link className="btn primary" to={`/billing?pay=${facts.id}`}>
              <Icon name="dollar" />
              {facts.plan.kind === 'pack' ? 'Sell a new pack' : 'Record payment'}
            </Link>
          )}
          <Link className="btn" to={`/members/${facts.id}`}>
            <Icon name="users" />
            Open profile
          </Link>
        </div>
      </div>
    </section>
  );
}
