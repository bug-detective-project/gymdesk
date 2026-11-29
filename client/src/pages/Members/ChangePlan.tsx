import { useEffect, useState } from 'react';
import { ApiError, request } from '../../api/request.ts';
import { Dialog } from '../../components/Dialog.tsx';
import { Field } from '../../components/Field.tsx';
import { Icon } from '../../components/Icon.tsx';
import { PriceLines } from '../../components/PriceLines.tsx';
import type { PriceLine } from '../../components/PriceLines.tsx';
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts';
import { changePlan } from '../../store/memberProfileSlice.ts';
import type { ProfileMember } from '../../store/memberProfileSlice.ts';
import { loadPlans } from '../../redux/actions/planActions';
import { selectPlansOnSale, selectPlansStatus } from '../../redux/selectors/plans';
import { formatDay } from '../../utils/format';

interface Quote {
  lines: PriceLine[];
  dueCents: number;
  paidThrough: string | null;
  visits: number | null;
  packExpiresOn: string | null;
}

/** Asks which plan the member moves to, shows what is due today and changes the plan. */
export function ChangePlan({ member, onClose }: { member: ProfileMember; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectPlansStatus);
  const others = useAppSelector(selectPlansOnSale).filter((plan) => plan.id !== member.plan.id);
  const [chosen, setChosen] = useState<number | null>(null);
  const [method, setMethod] = useState('card');
  const [quote, setQuote] = useState<{ planId: number; value: Quote } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const planId = chosen ?? others[0]?.id ?? null;

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(loadPlans());
    }
  }, [dispatch, status]);

  useEffect(() => {
    if (planId === null) {
      return undefined;
    }
    let current = true;
    request<Quote>(`/api/members/${member.id}/plan-quote?planId=${planId}`)
      .then((value) => {
        if (current) {
          setQuote({ planId, value });
        }
      })
      .catch((failure: unknown) => {
        if (current) {
          setError(failure instanceof ApiError ? failure.message : 'The quote could not be loaded');
        }
      });
    return () => {
      current = false;
    };
  }, [member.id, planId]);

  const shown = quote?.planId === planId ? quote.value : null;

  const save = async () => {
    if (planId === null) {
      return;
    }
    setSaving(true);
    setError(null);
    const result = await dispatch(changePlan({ id: member.id, planId, method }));
    if (changePlan.rejected.match(result)) {
      setSaving(false);
      setError(result.payload?.message ?? 'The plan could not be changed');
      return;
    }
    onClose();
  };

  return (
    <Dialog
      title="Change plan"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Keep the current plan
          </button>
          <button type="button" className="btn primary" disabled={saving || !shown} onClick={() => void save()}>
            <Icon name="check" />
            Change plan
          </button>
        </>
      }
    >
      <div className="form">
        <Field label="New plan" name="planId" as="select" value={planId === null ? '' : String(planId)} onChange={(event) => setChosen(Number(event.target.value))}>
          {others.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.name}
            </option>
          ))}
        </Field>
        <Field label="Paid with" name="method" as="select" value={method} onChange={(event) => setMethod(event.target.value)}>
          <option value="card">Card</option>
          <option value="cash">Cash</option>
          <option value="transfer">Bank transfer</option>
        </Field>
      </div>
      {shown && <PriceLines lines={shown.lines} totalLabel="Due today" totalCents={shown.dueCents} />}
      {shown?.paidThrough && (
        <p className="note">
          <Icon name="calendar" />
          The new plan starts today and runs through {formatDay(shown.paidThrough)}.
        </p>
      )}
      {shown?.packExpiresOn && (
        <p className="note">
          <Icon name="calendar" />
          {shown.visits} {shown.visits === 1 ? 'visit' : 'visits'}, valid until {formatDay(shown.packExpiresOn)}. A pack has no dues.
        </p>
      )}
      {error && (
        <p className="note danger" role="alert">
          <Icon name="alert" />
          {error}
        </p>
      )}
    </Dialog>
  );
}
