import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { ApiError, request } from '../../api/request.ts';
import { Icon } from '../../components/Icon.tsx';
import { checkIn, checkOut, cleared, lookup, memberPicked } from '../../store/checkinSlice.ts';
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts';
import { verdictFor } from './access.ts';
import { LatestList } from './LatestList.tsx';
import { PresentTile } from './PresentTile.tsx';
import type { Facts } from './types.ts';
import { usePresent } from './usePresent.ts';
import { useScanner } from './useScanner.ts';
import { Verdict } from './Verdict.tsx';

interface Place {
  id: number;
  name: string;
}

/** The turnstile's screen: the desk reads a key tag or looks a member up, and lets the member in. */
export function CheckInPage() {
  const dispatch = useAppDispatch();
  const locationId = useAppSelector((state) => state.location.id);
  const { query, found, facts, status, error, notice, saving } = useAppSelector((state) => state.checkin);
  const [params] = useSearchParams();
  const asked = params.get('q') ?? '';
  const [text, setText] = useState(asked);
  const [today, setToday] = useState<string | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [dayError, setDayError] = useState<string | null>(null);
  const { now, error: nowError, entered, left } = usePresent(locationId);

  useEffect(() => {
    let current = true;
    Promise.all([request<{ today: string }>('/api/today'), request<{ locations: Place[] }>('/api/locations')])
      .then(([day, answer]) => {
        if (current) {
          setToday(day.today);
          setPlaces(answer.locations);
        }
      })
      .catch((failure: unknown) => {
        // Without the day there is no answer to give: say so instead of showing nothing.
        if (current) {
          setDayError(`The day of the gyms could not be loaded: ${failure instanceof ApiError ? failure.message : 'the server could not be reached'}`);
        }
      });
    return () => {
      current = false;
    };
  }, []);

  // The screen starts clean, or on the member another screen sent ("Check in" on a profile).
  useEffect(() => {
    dispatch(cleared());
    if (asked.trim() !== '') {
      void dispatch(lookup(asked));
    }
  }, [dispatch, asked]);

  const letIn = useCallback(
    async (member: Facts) => {
      if (locationId === 'all') {
        return;
      }
      const result = await dispatch(checkIn({ facts: member, locationId }));
      // Someone who had not left this gym yet is let in again without counting twice.
      if (checkIn.fulfilled.match(result) && !result.payload.alreadyHere) {
        entered({ name: `${member.firstName} ${member.lastName}`, plan: member.plan.name });
      }
    },
    [dispatch, locationId, entered],
  );

  // A tag read by the reader is looked up and, when the answer is green, let in at once.
  const onScan = useCallback(
    async (tag: string) => {
      if (today === null) {
        return;
      }
      setText(tag);
      const result = await dispatch(lookup(tag));
      const member = lookup.fulfilled.match(result) && result.payload.length === 1 ? result.payload[0] : undefined;
      if (member && verdictFor(member, today).allowed) {
        await letIn(member);
      }
    },
    [dispatch, today, letIn],
  );
  // The reader waits for the day and the count of the gym: an answer needs both.
  useScanner((tag) => void onScan(tag), today !== null && now !== null);

  if (locationId === 'all') {
    return (
      <>
        <div className="head">
          <div>
            <h1>Check-in</h1>
            <p>The turnstile opens only on a green answer.</p>
          </div>
        </div>
        <p className="note">
          <Icon name="pin" />
          Choose a location in the top bar to check members in.
        </p>
      </>
    );
  }

  const search = (event: FormEvent) => {
    event.preventDefault();
    if (text.trim() !== '') {
      void dispatch(lookup(text));
    }
  };
  const out = async (member: Facts) => {
    const result = await dispatch(checkOut(member));
    if (checkOut.fulfilled.match(result)) {
      left({ name: `${member.firstName} ${member.lastName}`, plan: member.plan.name });
    }
  };
  const locationName = places.find((place) => place.id === locationId)?.name ?? '';

  return (
    <>
      <div className="head">
        <div>
          <h1>Check-in</h1>
          <p>Scan a key tag or look a member up. The turnstile opens only on a green answer.</p>
        </div>
      </div>

      <div className="cols">
        <div className="stack">
          <form className="scan" onSubmit={search} role="search">
            <div className="search">
              <Icon name="scan" />
              <input className="input" type="search" aria-label="Key tag or member name" placeholder="Key tag or member name" value={text} onChange={(event) => setText(event.target.value)} />
            </div>
            <button type="submit" className="btn primary big" disabled={status === 'searching'}>
              <Icon name="search" />
              Look up
            </button>
          </form>

          {notice && (
            <p className="note" role="status">
              <Icon name="okcircle" />
              {notice}
            </p>
          )}
          {(error ?? dayError) && (
            <p className="note danger" role="alert">
              <Icon name="alert" />
              {error ?? dayError}
            </p>
          )}

          {facts && today && <Verdict facts={facts} verdict={verdictFor(facts, today)} here={facts.openVisitLocationId === locationId} busy={saving} onCheckIn={() => void letIn(facts)} onCheckOut={() => void out(facts)} />}

          {status === 'ready' && !facts && found.length > 1 && (
            <section className="card">
              <header>
                <h2 id="found-title">Members found</h2>
              </header>
              <ul className="list" aria-labelledby="found-title">
                {found.map((member) => (
                  <li key={member.id}>
                    <button type="button" className="btn ghost" onClick={() => dispatch(memberPicked(member))}>
                      {member.firstName} {member.lastName} · {member.keyTag} · {member.plan.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {status === 'ready' && found.length === 0 && <p className="note warn">Nobody found for "{query}".</p>}

          {now && <LatestList events={now.latest} />}
        </div>

        <div className="stack">
          {now && <PresentTile now={now} locationName={locationName} />}
          {nowError && (
            <p className="note danger" role="alert">
              <Icon name="alert" />
              {nowError}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
