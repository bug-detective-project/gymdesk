import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../../api/request.ts';
import type { LocationChoice } from '../../store/locationSlice.ts';
import { fetchNow } from '../../api/checkins.ts';
import type { LatestEvent, LocationNow } from './types.ts';

/** Who came in or left, for the list of the latest movements. */
interface Who {
  name: string;
  plan: string;
}

const LATEST = 8;

/**
 * What is going on at a location now. `entered` and `left` move the count and the list of the
 * latest movements at once, without asking the server; `refresh` asks the server again.
 */
export function usePresent(locationId: LocationChoice) {
  const [loaded, setLoaded] = useState<{ locationId: number; now: LocationNow } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [asked, setAsked] = useState(0);

  useEffect(() => {
    if (locationId === 'all') {
      return undefined;
    }
    let current = true;
    fetchNow(locationId)
      .then((now) => {
        if (current) {
          setLoaded({ locationId, now });
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (current) {
          setError(failure instanceof ApiError ? failure.message : 'The server could not be reached');
        }
      });
    return () => {
      current = false;
    };
  }, [locationId, asked]);

  // Each change starts from the count as it is at that moment, never from the one a render saw.
  const move = useCallback((present: number, checkins: number, who?: Who) => {
    setLoaded((value) => {
      if (value === null) {
        return value;
      }
      const kind = present > 0 ? 'in' : 'out';
      const event: LatestEvent[] = who ? [{ id: `${kind}-local-${value.now.latest.length}-${value.now.checkinsToday}`, name: who.name, plan: who.plan, kind, at: new Date().toISOString() }] : [];
      return {
        ...value,
        now: { ...value.now, present: Math.max(0, value.now.present + present), checkinsToday: value.now.checkinsToday + checkins, latest: [...event, ...value.now.latest].slice(0, LATEST) },
      };
    });
  }, []);
  const entered = useCallback((who?: Who) => move(1, 1, who), [move]);
  const left = useCallback((who?: Who) => move(-1, 0, who), [move]);
  const refresh = useCallback(() => setAsked((count) => count + 1), []);

  return { now: loaded !== null && loaded.locationId === locationId ? loaded.now : null, error, entered, left, refresh };
}
