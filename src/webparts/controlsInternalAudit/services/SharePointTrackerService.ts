import { ISavedTracker, ITrackerData, ITrackerUser } from '../models/ITracker';
import { DEFAULT_TRACKER_LIST_NAME, ITrackerService } from './ITrackerService';
import { ISPRest, SPItem, addItem, asText, listUrl, odataString, updateItem } from './SPRest';

interface ISPItems {
  value?: SPItem[];
}

/**
 * Journey trackers in a SharePoint list, one item per person:
 * Title (name), Email (indexed), TrackerData (the answers as JSON). See scripts/Provision-ControlsInternalAuditTrackerList.ps1,
 * which also makes each person able to read and edit only their own item.
 */
export class SharePointTrackerService implements ITrackerService {
  public readonly label: string;
  private readonly _rest: ISPRest;
  private readonly _list: string;
  /** Item id of each person's tracker, once known. */
  private readonly _ids: { [email: string]: string } = {};

  constructor(rest: ISPRest, webUrl: string, listName: string = DEFAULT_TRACKER_LIST_NAME) {
    const name: string = listName || DEFAULT_TRACKER_LIST_NAME;
    this._rest = rest;
    this._list = listUrl(webUrl, name);
    this.label = `the "${name}" SharePoint list`;
  }

  public async load(user: ITrackerUser): Promise<ISavedTracker | undefined> {
    const item: SPItem | undefined = await this._find(user);
    if (!item) {
      return undefined;
    }
    const raw: string = asText(item.TrackerData);
    let data: ITrackerData | undefined;
    try {
      data = raw ? (JSON.parse(raw) as ITrackerData) : undefined;
    } catch {
      data = undefined;
    }
    return data ? { data, savedAt: asText(item.Modified) || undefined } : undefined;
  }

  public async save(user: ITrackerUser, data: ITrackerData): Promise<string> {
    const fields: SPItem = { Title: user.displayName || user.email, Email: user.email, TrackerData: JSON.stringify(data) };
    let id: string | undefined = this._ids[user.email];
    if (!id) {
      const existing: SPItem | undefined = await this._find(user);
      id = existing ? asText(existing.Id) : undefined;
    }
    if (id) {
      await updateItem(this._rest, this._list, id, fields);
    } else {
      this._ids[user.email] = await addItem(this._rest, this._list, fields);
    }
    return new Date().toISOString();
  }

  private async _find(user: ITrackerUser): Promise<SPItem | undefined> {
    const url: string =
      `${this._list}/items?$select=Id,TrackerData,Modified&$top=1&$orderby=Modified desc` +
      `&$filter=Email eq ${odataString(user.email)}`;
    const result: ISPItems = (await this._rest.get(url)) as ISPItems;
    const item: SPItem | undefined = (result.value || [])[0];
    if (item) {
      this._ids[user.email] = asText(item.Id);
    }
    return item;
  }
}
