/** Choices of the Status / Needed Now? drop-downs (as in the tracker PDF). */
export type TrackerStatus = 'Not Started' | 'In-Progress' | 'Completed' | 'Deferred';

export const TRACKER_STATUSES: TrackerStatus[] = ['Not Started', 'In-Progress', 'Completed', 'Deferred'];

/** A row of the Terminal 1 and Foundational Flight Paths table (the rows are fixed, see data/tracker.ts). */
export interface IProgressEntry {
  status: TrackerStatus;
  takeaway: string;
}

/** A row of the Role-Specific Flight Paths table (the person names the topic). */
export interface IRoleEntry {
  topic: string;
  status: TrackerStatus;
  takeaway: string;
}

/** Everything a person fills in on the journey tracker. Stored as JSON, one item per person. */
export interface ITrackerData {
  /** Format version of this object, for later changes. */
  version: 1;
  /** By row id of data/tracker.ts PROGRESS_ROWS. */
  progress: { [rowId: string]: IProgressEntry };
  roleSpecific: IRoleEntry[];
  skillsToBuild: string;
  whyNow: string;
  actions: string;
}

/** The person filling in the tracker. */
export interface ITrackerUser {
  displayName: string;
  /** Lower case; the tracker is stored under this address. */
  email: string;
}

/** A saved tracker and when it was saved. */
export interface ISavedTracker {
  data: ITrackerData;
  /** ISO date-time of the last save, if known. */
  savedAt?: string;
}
