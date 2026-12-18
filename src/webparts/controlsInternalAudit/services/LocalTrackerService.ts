import { ISavedTracker, ITrackerData, ITrackerUser } from '../models/ITracker';
import { ITrackerService } from './ITrackerService';
import { readStored, writeStored } from '../utils/localStore';

/** Trackers kept in this browser (testing without SharePoint), by email. */
export class LocalTrackerService implements ITrackerService {
  public readonly label: string = 'this browser (testing)';
  private readonly _key: string;

  constructor(storeKey: string) {
    this._key = storeKey;
  }

  public load(user: ITrackerUser): Promise<ISavedTracker | undefined> {
    const all: { [email: string]: ISavedTracker } = readStored(this._key) || {};
    return Promise.resolve(all[user.email]);
  }

  public save(user: ITrackerUser, data: ITrackerData): Promise<string> {
    const all: { [email: string]: ISavedTracker } = readStored(this._key) || {};
    const savedAt: string = new Date().toISOString();
    all[user.email] = { data, savedAt };
    writeStored(this._key, all);
    return Promise.resolve(savedAt);
  }
}
