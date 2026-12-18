import * as React from 'react';
import styles from './TrackerPage.module.scss';
import { IProgressEntry, IRoleEntry, ITrackerData, ITrackerUser } from '../../models/ITracker';
import { ITrackerService } from '../../services/ITrackerService';
import { IUseTracker, useTracker } from '../../hooks/useTracker';
import { buildTrackerPdf } from '../../utils/trackerPdf';
import { downloadBytes } from '../../utils/pdfWriter';
import { CoverSheet, NextStepField, ProgressSheet, ReflectionSheet, WelcomeSheet } from './TrackerSheets';

export interface ITrackerPageProps {
  /** Where each person's tracker is kept. */
  service: ITrackerService;
  /** The signed-in person (keep the same object between renders). */
  user?: ITrackerUser;
}

function savedText(t: IUseTracker): string {
  switch (t.state) {
    case 'loading':
      return 'Loading your tracker…';
    case 'unsaved':
      return 'Unsaved changes…';
    case 'saving':
      return 'Saving…';
    case 'error':
      return t.error || 'Something went wrong.';
    default:
      return t.savedAt ? `Saved ${new Date(t.savedAt).toLocaleString()}` : 'Nothing saved yet';
  }
}

/** File name of the download, e.g. ControlsInternalAudit_JourneyTracker_2026-12-17.pdf. */
function fileName(now: Date): string {
  const pad = (n: number): string => (n < 10 ? `0${n}` : String(n));
  return `ControlsInternalAudit_JourneyTracker_${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.pdf`;
}

/**
 * Download and Track Your Progress: the journey tracker as a form, laid out like the PDF of the server site.
 * Answers are saved for the signed-in person (by email) and loaded again on the next visit;
 * Download PDF saves the filled-in tracker as a PDF at any time.
 */
export const TrackerPage = React.memo(function TrackerPage({ service, user }: ITrackerPageProps): React.ReactElement {
  const tracker: IUseTracker = useTracker(service, user);
  const { update } = tracker;
  const busy: boolean = tracker.state === 'loading';

  const onProgress = React.useCallback(
    (rowId: string, change: Partial<IProgressEntry>): void =>
      update((d: ITrackerData) => {
        const progress: ITrackerData['progress'] = { ...d.progress };
        progress[rowId] = { ...progress[rowId], ...change };
        return { ...d, progress };
      }),
    [update]
  );

  const onRole = React.useCallback(
    (index: number, change: Partial<IRoleEntry>): void =>
      update((d: ITrackerData) => ({
        ...d,
        roleSpecific: d.roleSpecific.map((r, i) => (i === index ? { ...r, ...change } : r))
      })),
    [update]
  );

  const onField = React.useCallback(
    (field: NextStepField, value: string): void =>
      update((d: ITrackerData) => {
        const next: ITrackerData = { ...d };
        next[field] = value;
        return next;
      }),
    [update]
  );

  const download = (): void => {
    const now: Date = new Date();
    downloadBytes(buildTrackerPdf(tracker.data, user, now), fileName(now), 'application/pdf');
  };

  return (
    <section className={styles.viewer}>
      <div className={styles.toolbar}>
        <span className={[styles.status, tracker.state === 'error' ? styles.statusError : ''].join(' ')} role="status">
          {savedText(tracker)}
        </span>
        <span className={styles.storage}>
          {user && user.email ? `Saved for ${user.email} in ${service.label}` : ''}
        </span>
        <span className={styles.toolbarButtons}>
          <button
            type="button"
            className={styles.toolButton}
            onClick={tracker.saveNow}
            disabled={busy || tracker.state === 'saved' || tracker.state === 'ready'}
          >
            Save
          </button>
          <button type="button" className={[styles.toolButton, styles.toolPrimary].join(' ')} onClick={download} disabled={busy}>
            Download PDF
          </button>
        </span>
      </div>
      <fieldset className={styles.sheets} disabled={busy}>
        <CoverSheet />
        <WelcomeSheet />
        <ProgressSheet data={tracker.data} onProgress={onProgress} onRole={onRole} />
        <ReflectionSheet data={tracker.data} onField={onField} />
      </fieldset>
    </section>
  );
});
