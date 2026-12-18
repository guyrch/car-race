import * as React from 'react';
import styles from './TrackerPage.module.scss';
import { IProgressEntry, IRoleEntry, ITrackerData, TRACKER_STATUSES, TrackerStatus } from '../../models/ITracker';
import { PROGRESS_ROWS, TRACKER_TEXT } from '../../data/tracker';
import { GlobeArt } from '../Art/GlobeArt';

const T = TRACKER_TEXT;

/** A page of the tracker: white sheet with the copyright footer and page number. */
const Sheet = React.memo(function Sheet({
  page,
  children
}: {
  page?: number;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div className={styles.sheet}>
      {children}
      {page !== undefined && (
        <div className={styles.sheetFooter}>
          <span>{T.copyright}</span>
          <span>{page}</span>
        </div>
      )}
    </div>
  );
});

/** Teal title band at the top of a sheet. */
const Band = React.memo(function Band({ title }: { title: string }): React.ReactElement {
  return (
    <div className={styles.band}>
      <h2 className={styles.bandTitle}>{title}</h2>
      <svg className={styles.bandPlane} viewBox="0 0 120 40" aria-hidden="true" focusable="false">
        <path d="M2 38 C40 30 80 16 112 4" fill="none" stroke="#ffffff" strokeWidth="0.8" opacity="0.8" />
        <path d="M104 8 L118 2 L110 10 Z" fill="#ffffff" />
      </svg>
    </div>
  );
});

const StatusSelect = React.memo(function StatusSelect({
  value,
  label,
  onChange
}: {
  value: TrackerStatus;
  label: string;
  onChange: (value: TrackerStatus) => void;
}): React.ReactElement {
  return (
    <select
      className={styles.select}
      value={value}
      aria-label={label}
      onChange={(e) => onChange(e.target.value as TrackerStatus)}
    >
      {TRACKER_STATUSES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
});

export const CoverSheet = React.memo(function CoverSheet(): React.ReactElement {
  return (
    <Sheet>
      <div className={styles.cover}>
        <span className={styles.coverLogo}>
          Deloitte<span className={styles.coverDot}>.</span>
        </span>
        <GlobeArt className={styles.coverGlobe} />
        <h1 className={styles.coverTitle}>
          {T.coverTitle.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
      </div>
    </Sheet>
  );
});

export const WelcomeSheet = React.memo(function WelcomeSheet(): React.ReactElement {
  return (
    <Sheet page={1}>
      <Band title={T.welcomeTitle} />
      <div className={styles.sheetBody}>
        <p>{T.welcomeIntro}</p>
        <h3 className={styles.sheetHeading}>{T.instructionsTitle}</h3>
        <ul className={styles.sheetList}>
          {T.instructions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h3 className={styles.sheetHeading}>{T.howToTitle}</h3>
        <p>{T.howTo}</p>
      </div>
    </Sheet>
  );
});

export interface IProgressSheetProps {
  data: ITrackerData;
  onProgress: (rowId: string, change: Partial<IProgressEntry>) => void;
  onRole: (index: number, change: Partial<IRoleEntry>) => void;
}

export const ProgressSheet = React.memo(function ProgressSheet({
  data,
  onProgress,
  onRole
}: IProgressSheetProps): React.ReactElement {
  return (
    <Sheet page={2}>
      <Band title={T.progressTitle} />
      <div className={styles.sheetBody}>
        <h3 className={styles.sheetHeading}>{T.foundationalTitle}</h3>
        <p>{T.foundationalIntro}</p>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: '19%' }}>Journey Phase</th>
              <th style={{ width: '22%' }}>Flight Path</th>
              <th style={{ width: '21%' }}>Status</th>
              <th>Key Takeaway or Skills Built/Enhanced</th>
            </tr>
          </thead>
          <tbody>
            {PROGRESS_ROWS.map((row) => {
              const entry: IProgressEntry = data.progress[row.id];
              return (
                <tr key={row.id}>
                  <td>{row.phase}</td>
                  <td>{row.path}</td>
                  <td className={styles.fieldCell}>
                    <StatusSelect
                      value={entry.status}
                      label={`Status: ${row.path}`}
                      onChange={(status) => onProgress(row.id, { status })}
                    />
                  </td>
                  <td className={styles.fieldCell}>
                    <textarea
                      className={styles.cellInput}
                      rows={2}
                      value={entry.takeaway}
                      aria-label={`Key takeaway: ${row.path}`}
                      onChange={(e) => onProgress(row.id, { takeaway: e.target.value })}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <h3 className={styles.sheetHeading}>{T.roleTitle}</h3>
        <p>{T.roleIntro}</p>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: '28%' }}>Topic/Learning Item</th>
              <th style={{ width: '24%' }}>Needed Now?</th>
              <th>Key Takeaway or Skills Built/Enhanced</th>
            </tr>
          </thead>
          <tbody>
            {data.roleSpecific.map((entry, i) => (
              <tr key={i}>
                <td className={styles.fieldCell}>
                  <input
                    className={styles.cellInput}
                    type="text"
                    value={entry.topic}
                    placeholder={String(i + 1)}
                    aria-label={`Topic ${i + 1}`}
                    onChange={(e) => onRole(i, { topic: e.target.value })}
                  />
                </td>
                <td className={styles.fieldCell}>
                  <StatusSelect
                    value={entry.status}
                    label={`Needed now: topic ${i + 1}`}
                    onChange={(status) => onRole(i, { status })}
                  />
                </td>
                <td className={styles.fieldCell}>
                  <textarea
                    className={styles.cellInput}
                    rows={2}
                    value={entry.takeaway}
                    aria-label={`Key takeaway: topic ${i + 1}`}
                    onChange={(e) => onRole(i, { takeaway: e.target.value })}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Sheet>
  );
});

export type NextStepField = 'skillsToBuild' | 'whyNow' | 'actions';

export interface IReflectionSheetProps {
  data: ITrackerData;
  onField: (field: NextStepField, value: string) => void;
}

export const ReflectionSheet = React.memo(function ReflectionSheet({ data, onField }: IReflectionSheetProps): React.ReactElement {
  const fields: Array<{ key: NextStepField; label: string }> = [
    { key: 'skillsToBuild', label: T.skillsToBuildLabel },
    { key: 'whyNow', label: T.whyNowLabel },
    { key: 'actions', label: T.actionsLabel }
  ];
  return (
    <Sheet page={3}>
      <Band title={T.reflectionTitle} />
      <div className={styles.sheetBody}>
        <p>{T.reflectionIntro}</p>
        <h3 className={styles.sheetHeading}>{T.individualTitle}</h3>
        <ol className={styles.questions}>
          {T.individualQuestions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
        <h3 className={styles.sheetHeading}>{T.coachTitle}</h3>
        <p>{T.coachIntro}</p>
        <ol className={styles.questions}>
          {T.coachQuestions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
        <h3 className={styles.sheetHeading}>{T.nextStepsTitle}</h3>
        <p>{T.nextStepsIntro}</p>
        {fields.map((f) => (
          <label key={f.key} className={styles.fieldBlock}>
            <span className={styles.fieldLabel}>{f.label}</span>
            <textarea
              className={styles.boxInput}
              rows={3}
              value={data[f.key]}
              onChange={(e) => onField(f.key, e.target.value)}
            />
          </label>
        ))}
      </div>
    </Sheet>
  );
});
