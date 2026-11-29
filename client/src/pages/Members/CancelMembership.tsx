import { useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx';
import { Field } from '../../components/Field.tsx';
import { Icon } from '../../components/Icon.tsx';
import { useAppDispatch } from '../../store/hooks.ts';
import { cancelMembership } from '../../store/memberProfileSlice.ts';
import type { ProfileMember } from '../../store/memberProfileSlice.ts';
import { formatDay } from '../../utils/format';

/** Asks before ending a membership, saying until when the member still gets in. */
export function CancelMembership({ member, onClose }: { member: ProfileMember; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const [reason, setReason] = useState('Moving away');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const cancel = async () => {
    setSaving(true);
    setError(null);
    const result = await dispatch(cancelMembership({ id: member.id, reason }));
    if (cancelMembership.rejected.match(result)) {
      setSaving(false);
      setError(result.payload?.message ?? 'The membership could not be canceled');
      return;
    }
    onClose();
  };

  return (
    <ConfirmDialog title="Cancel the membership?" confirm="Cancel membership" cancel="Keep the membership" icon="xcircle" busy={saving} onConfirm={() => void cancel()} onClose={onClose}>
      <p>
        {member.paidThrough ? (
          <>
            {member.firstName} {member.lastName} keeps access until <b>{formatDay(member.paidThrough)}</b>, the last day already paid. After that the key tag stops opening the turnstile.
          </>
        ) : (
          <>
            {member.firstName} {member.lastName} keeps the visits left in the pack until it runs out.
          </>
        )}{' '}
        The visits and payments stay on record.
      </p>
      <Field label="Reason (optional)" name="reason" as="select" value={reason} onChange={(event) => setReason(event.target.value)}>
        <option>Moving away</option>
        <option>Price</option>
        <option>Not using it</option>
        <option>Other</option>
      </Field>
      {error && (
        <p className="note danger" role="alert">
          <Icon name="alert" />
          {error}
        </p>
      )}
    </ConfirmDialog>
  );
}
