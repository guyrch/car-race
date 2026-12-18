import * as React from 'react';
import { ITrackerData, ITrackerUser } from '../models/ITracker';
import { ITrackerService } from '../services/ITrackerService';
import { emptyTracker, normalizeTracker } from '../data/tracker';

export type TrackerState = 'loading' | 'ready' | 'unsaved' | 'saving' | 'saved' | 'error';

export interface IUseTracker {
  data: ITrackerData;
  state: TrackerState;
  /** When the tracker was last saved (ISO), if known. */
  savedAt?: string;
  error?: string;
  /** Replaces the answers (saved automatically shortly after). */
  update: (change: (current: ITrackerData) => ITrackerData) => void;
  /** Saves now. */
  saveNow: () => void;
}

/** Wait after the last change before saving automatically, ms. */
const AUTOSAVE_DELAY: number = 1500;

function message(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/**
 * The signed-in person's journey tracker: loads it from the service, and saves it automatically
 * a moment after each change (and when the page is left).
 */
export function useTracker(service: ITrackerService, user: ITrackerUser | undefined): IUseTracker {
  const [data, setData] = React.useState<ITrackerData>(emptyTracker);
  const [state, setState] = React.useState<TrackerState>('loading');
  const [savedAt, setSavedAt] = React.useState<string | undefined>(undefined);
  const [error, setError] = React.useState<string | undefined>(undefined);

  // Latest values for the timer and the unmount save.
  const latest = React.useRef<{ data: ITrackerData; dirty: boolean }>({ data, dirty: false });
  const timer = React.useRef<number | undefined>(undefined);

  React.useEffect(() => {
    let cancelled: boolean = false;
    setState('loading');
    setError(undefined);
    if (!user || !user.email) {
      setState('error');
      setError('The signed-in person has no email address, so the tracker cannot be saved.');
      return;
    }
    service.load(user).then(
      (saved) => {
        if (cancelled) {
          return;
        }
        const loaded: ITrackerData = normalizeTracker(saved ? saved.data : undefined);
        latest.current = { data: loaded, dirty: false };
        setData(loaded);
        setSavedAt(saved ? saved.savedAt : undefined);
        setState('ready');
      },
      (e: unknown) => {
        if (!cancelled) {
          setState('error');
          setError(`The saved tracker could not be loaded: ${message(e)}`);
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, [service, user]);

  const save = React.useCallback((): void => {
    if (timer.current !== undefined) {
      window.clearTimeout(timer.current);
      timer.current = undefined;
    }
    if (!user || !user.email || !latest.current.dirty) {
      return;
    }
    const snapshot: ITrackerData = latest.current.data;
    latest.current.dirty = false;
    setState('saving');
    service.save(user, snapshot).then(
      (at) => {
        setSavedAt(at);
        setError(undefined);
        // Still 'unsaved' if something changed while saving.
        setState(latest.current.dirty ? 'unsaved' : 'saved');
      },
      (e: unknown) => {
        latest.current.dirty = true;
        setState('error');
        setError(`Your changes could not be saved: ${message(e)}`);
      }
    );
  }, [service, user]);

  const update = React.useCallback(
    (change: (current: ITrackerData) => ITrackerData): void => {
      const next: ITrackerData = change(latest.current.data);
      latest.current = { data: next, dirty: true };
      setData(next);
      setState('unsaved');
      if (timer.current !== undefined) {
        window.clearTimeout(timer.current);
      }
      timer.current = window.setTimeout(save, AUTOSAVE_DELAY);
    },
    [save]
  );

  // Save what is left when the page is hidden or the tracker is closed.
  React.useEffect(() => {
    const onHide = (): void => {
      if (document.visibilityState === 'hidden') {
        save();
      }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      save();
    };
  }, [save]);

  return { data, state, savedAt, error, update, saveNow: save };
}
