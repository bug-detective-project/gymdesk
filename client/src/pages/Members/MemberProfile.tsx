import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router';
import { getList } from '../../api/api';
import { Avatar } from '../../components/Avatar.tsx';
import { Badge } from '../../components/Badge.tsx';
import { Dialog } from '../../components/Dialog.tsx';
import { Field } from '../../components/Field.tsx';
import { Icon } from '../../components/Icon.tsx';
import { loadProfile, saveContact } from '../../store/memberProfileSlice.ts';
import type { Location } from '../../types.ts';
import { formatDay, formatDayTime, formatTime } from '../../utils/format';
import { formatMoney } from '../../utils/money.ts';
import { maskPhone, stayText } from '../../utils/text.ts';
import { CancelMembership } from './CancelMembership.tsx';
import { ChangePlan } from './ChangePlan.tsx';
import { Freeze } from './Freeze.tsx';
import { StatusBadge } from './status.tsx';

const METHOD: any = { card: 'Card', cash: 'Cash', transfer: 'Bank transfer' };

function priceText(plan: any) {
  if (plan.kind === 'annual') {
    return `${formatMoney(plan.annualCents)} a year`;
  }
  return plan.kind === 'pack' ? formatMoney(plan.priceCents) : `${formatMoney(plan.priceCents)} a month`;
}

function stay(visit: any) {
  if (!visit.checkedOutAt) {
    return <Badge tone="ok">In the gym</Badge>;
  }
  const minutes = Math.round((Date.parse(visit.checkedOutAt) - Date.parse(visit.checkedInAt)) / 60000);
  return <span className="muted small">{stayText(minutes)}</span>;
}

function EditContact({ member, onClose }: any) {
  const dispatch: any = useDispatch();
  const [values, setValues] = useState({
    firstName: member.firstName,
    lastName: member.lastName,
    email: member.email,
    phone: member.phone ?? '',
    birthday: member.birthday ?? '',
    emergencyContact: member.emergencyContact ?? '',
  });
  const [fields, setFields] = useState<any>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const field = (name: keyof typeof values) => ({ name, value: values[name], error: fields[name], onChange: (event: any) => setValues({ ...values, [name]: event.target.value }) });

  const save = async (event: any) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const result = await dispatch(saveContact({ id: member.id, ...values }));
    if (saveContact.rejected.match(result)) {
      const refused = (result.payload as any)?.fields ?? {};
      setSaving(false);
      setFields(refused);
      setError(Object.keys(refused).length > 0 ? null : ((result.payload as any)?.message ?? 'The contact could not be saved'));
      return;
    }
    onClose();
  };

  return (
    <Dialog title="Edit contact" onClose={onClose}>
      <form className="form" onSubmit={save} noValidate>
        <Field label="First name" {...field('firstName')} />
        <Field label="Last name" {...field('lastName')} />
        <Field label="Email" type="email" wide {...field('email')} />
        <Field label="Phone" type="tel" inputMode="tel" placeholder="(303) 555-0100" {...field('phone')} onChange={(event) => setValues({ ...values, phone: maskPhone(event.target.value) })} />
        <Field label="Birthday" type="date" {...field('birthday')} />
        <Field label="Emergency contact" wide {...field('emergencyContact')} />
        {error && (
          <p className="note danger wide" role="alert">
            <Icon name="alert" />
            {error}
          </p>
        )}
        <div className="actions wide" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={saving}>
            <Icon name="check" />
            Save contact
          </button>
        </div>
      </form>
    </Dialog>
  );
}

export function MemberProfile() {
  const { id } = useParams();
  const dispatch: any = useDispatch();
  const profile = useSelector((state: any) => state.memberProfile);
  const [dialog, setDialog] = useState<'plan' | 'freeze' | 'cancel' | 'contact' | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);

  useEffect(() => {
    dispatch(loadProfile(Number(id)));
  }, [dispatch, id]);

  useEffect(() => {
    getList('/api/locations', 'locations').then(setLocations);
  }, []);

  if (profile.status === 'failed') {
    return (
      <>
        <p className="small muted">
          <Link to="/members">Members</Link> / Member
        </p>
        <p className="note danger" role="alert">
          <Icon name="alert" />
          {profile.error}
        </p>
      </>
    );
  }
  if (!profile.current || profile.current.member.id !== Number(id)) {
    return <p className="muted">Loading the member…</p>;
  }

  const { member, plan, payments, nextPayment, visits, visitsLast30Days, visitsThisYear } = profile.current;
  const name = `${member.firstName} ${member.lastName}`;
  const canceled = member.status === 'canceled';
  const close = () => setDialog(null);

  return (
    <>
      <p className="small muted">
        <Link to="/members">Members</Link> / {name}
      </p>
      <div className="head">
        <div className="person">
          <Avatar firstName={member.firstName} lastName={member.lastName} size="lg" />
          <div>
            <h1>{name}</h1>
            <p className="muted">
              Key tag {member.keyTag} · member since {formatDay(member.joinedOn)} · <StatusBadge status={member.status} daysLate={member.daysLate} />
            </p>
          </div>
        </div>
        <div className="actions">
          <Link className="btn primary" to={`/?q=${encodeURIComponent(member.keyTag)}`}>
            <Icon name="login" />
            Check in
          </Link>
          {!canceled && (
            <button type="button" className="btn" onClick={() => setDialog('plan')}>
              <Icon name="layers" />
              Change plan
            </button>
          )}
          {!canceled && plan.kind !== 'pack' && !member.frozenUntil && (
            <button type="button" className="btn" onClick={() => setDialog('freeze')}>
              <Icon name="pause" />
              Freeze
            </button>
          )}
          {!canceled && (
            <button type="button" className="btn danger" onClick={() => setDialog('cancel')}>
              <Icon name="xcircle" />
              Cancel membership
            </button>
          )}
        </div>
      </div>

      <div className="cols">
        <div className="stack">
          <section className="card">
            <header>
              <h2>Payments</h2>
              <Link className="btn sm" to={`/billing?pay=${member.id}`}>
                <Icon name="dollar" />
                Record payment
              </Link>
            </header>
            <table className="rows">
              <thead>
                <tr>
                  <th>Due</th>
                  <th>For</th>
                  <th>Paid on</th>
                  <th>Method</th>
                  <th className="right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {nextPayment && (
                  <tr>
                    <td className="main num">
                      <b>{formatDay(nextPayment.dueOn)}</b>
                    </td>
                    <td data-l="For">{plan.name}</td>
                    <td data-l="Paid on">{member.daysLate > 0 ? <StatusBadge status={member.status} daysLate={member.daysLate} /> : <Badge>Not due yet</Badge>}</td>
                    <td data-l="Method" className="muted">
                      To be paid
                    </td>
                    <td data-l="Amount" className="right num">
                      {formatMoney(nextPayment.amountCents)}
                    </td>
                  </tr>
                )}
                {payments.map((payment: any) => (
                  <tr key={payment.id}>
                    <td className="main num">
                      <b>{formatDay(payment.dueOn)}</b>
                    </td>
                    <td data-l="For">{payment.ref}</td>
                    <td data-l="Paid on" className="num">
                      {formatDay(payment.paidOn)}
                    </td>
                    <td data-l="Method">{METHOD[payment.method] ?? payment.method}</td>
                    <td data-l="Amount" className="right num">
                      {formatMoney(payment.amountCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className="card">
            <header>
              <h2>Visits</h2>
              <span className="muted small">
                {visitsLast30Days} in the last 30 days · {visitsThisYear} this year
              </span>
            </header>
            <ul className="list">
              {visits.map((visit: any) => (
                <li key={visit.id}>
                  <span>
                    <b className="num">
                      {formatDayTime(visit.checkedInAt)}
                      {visit.checkedOutAt ? ` to ${formatTime(visit.checkedOutAt)}` : ''}
                    </b>
                    <br />
                    <span className="muted small">{visit.location}</span>
                  </span>
                  {stay(visit)}
                </li>
              ))}
              {visits.length === 0 && <li className="muted">No visits yet.</li>}
            </ul>
          </section>
        </div>
        <div className="stack">
          <section className="card">
            <header>
              <h2>Plan</h2>
              <Badge tone="brand">{plan.name}</Badge>
            </header>
            <div className="body">
              <dl className="kv">
                <dt>Price</dt>
                <dd className="num">{priceText(plan)}</dd>
                {member.paidThrough && (
                  <>
                    <dt>Paid through</dt>
                    <dd className="num">{formatDay(member.paidThrough)}</dd>
                  </>
                )}
                {member.dueOn && !canceled && (
                  <>
                    <dt>Next due</dt>
                    <dd className="num">{formatDay(member.dueOn)}</dd>
                  </>
                )}
                <dt>Visits</dt>
                <dd>{member.visitsLeft === null ? 'Unlimited' : `${member.visitsLeft} left`}</dd>
                {member.packExpiresOn && (
                  <>
                    <dt>Valid until</dt>
                    <dd className="num">{formatDay(member.packExpiresOn)}</dd>
                  </>
                )}
                {member.frozenUntil && (
                  <>
                    <dt>Frozen until</dt>
                    <dd className="num">{formatDay(member.frozenUntil)}</dd>
                  </>
                )}
                {member.canceledOn && (
                  <>
                    <dt>Canceled on</dt>
                    <dd className="num">{formatDay(member.canceledOn)}</dd>
                    <dt>Reason given</dt>
                    <dd>{member.cancelReason ?? 'None'}</dd>
                  </>
                )}
                <dt>Home location</dt>
                <dd>{locations.find((location) => location.id === member.locationId)?.name ?? ''}</dd>
              </dl>
            </div>
          </section>
          <section className="card">
            <header>
              <h2>Contact</h2>
              <button type="button" className="btn sm" onClick={() => setDialog('contact')}>
                <Icon name="pencil" />
                Edit
              </button>
            </header>
            <div className="body">
              <dl className="kv">
                <dt>Email</dt>
                <dd>{member.email}</dd>
                <dt>Phone</dt>
                <dd className="num">{member.phone ?? 'None'}</dd>
                <dt>Birthday</dt>
                <dd>{member.birthday ? formatDay(member.birthday) : 'None'}</dd>
                <dt>Emergency contact</dt>
                <dd>{member.emergencyContact ?? 'None'}</dd>
              </dl>
            </div>
          </section>
        </div>
      </div>

      {dialog === 'plan' && <ChangePlan member={member} onClose={close} />}
      {dialog === 'freeze' && <Freeze member={member} onClose={close} />}
      {dialog === 'cancel' && <CancelMembership member={member} onClose={close} />}
      {dialog === 'contact' && <EditContact member={member} onClose={close} />}
    </>
  );
}
