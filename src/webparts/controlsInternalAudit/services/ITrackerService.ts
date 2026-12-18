import { ISavedTracker, ITrackerData, ITrackerUser } from '../models/ITracker';

/** SharePoint list holding one journey tracker per person. */
export const DEFAULT_TRACKER_LIST_NAME: string = 'ControlsInternalAuditTracker';

/** Where each person's journey tracker is kept. */
export interface ITrackerService {
  /** Shown under the tracker, e.g. 'the "ControlsInternalAuditTracker" SharePoint list'. */
  readonly label: string;
  /** The person's saved tracker, or undefined when they have none yet. */
  load(user: ITrackerUser): Promise<ISavedTracker | undefined>;
  /** Saves the person's tracker (creates or replaces it); resolves with the save time. */
  save(user: ITrackerUser, data: ITrackerData): Promise<string>;
}
