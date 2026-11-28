import { useEffect, useState } from 'react';
import { request } from '../../api/request.ts';
import { Dialog } from '../../components/Dialog.tsx';
import { Field } from '../../components/Field.tsx';
import { Icon } from '../../components/Icon.tsx';
import { useAppDispatch } from '../../store/hooks.ts';
import { freezeMembership } from '../../store/memberProfileSlice.ts';
import type { ProfileMember } from '../../store/memberProfileSlice.ts';

/** The day `days` days after a day, both as YYYY-MM-DD. */
function daysAfter(day: string, days: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Asks from when until when, and freezes the membership. */
export function Freeze({ member, onClose }: { member: ProfileMember; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const [from, setFrom] = useState('');
  const [until, setUntil] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // The form opens on a month that starts tomorrow, counted on the calendar of the gyms.
  useEffect(() => {
    let current = true;
    request<{ today: string }>('/api/today')
      .then(({ today }) => {
        if (current) {
          setFrom((value) => value || daysAfter(today, 1));
          setUntil((value) => value || daysAfter(today, 32));
        }
      })
      .catch(() => {
        // Without the day the form opens empty, and the desk types the two dates.
      });
    return () => {
      current = false;
    };
  }, []);

  const save = async () => {
    setSaving(true);
    setFields({});
    setError(null);
    const result = await dispatch(freezeMembership({ id: member.id, from, until }));
    if (freezeMembership.rejected.match(result)) {
      setSaving(false);
      setFields(result.payload?.fields ?? {});
      setError(Object.keys(result.payload?.fields ?? {}).length > 0 ? null : (result.payload?.message ?? 'The membership could not be frozen'));
      return;
    }
    onClose();
  };

  return (
    <Dialog
      title="Freeze the membership?"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Do not freeze
          </button>
          <button type="button" className="btn primary" disabled={saving} onClick={() => void save()}>
            <Icon name="pause" />
            Freeze
          </button>
        </>
      }
    >
      <p>
        {member.firstName} will not be charged and cannot check in while the membership is frozen. A freeze lasts from 7 days to 3 months, and the last paid day moves by the days frozen.
      </p>
      <div className="form">
        <Field label="From" name="from" type="date" value={from} onChange={(event) => setFrom(event.target.value)} error={fields.from} />
        <Field label="Until" name="until" type="date" value={until} onChange={(event) => setUntil(event.target.value)} error={fields.until} />
      </div>
      {error && (
        <p className="note danger" role="alert">
          <Icon name="alert" />
          {error}
        </p>
      )}
    </Dialog>
  );
}
