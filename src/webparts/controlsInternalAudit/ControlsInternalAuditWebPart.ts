import * as React from 'react';
import { createRoot, Root } from 'react-dom/client';
import { Version } from '@microsoft/sp-core-library';
import {
  IPropertyPaneConfiguration,
  IPropertyPaneDropdownOption,
  PropertyPaneDropdown,
  PropertyPaneSlider,
  PropertyPaneTextField,
  PropertyPaneToggle
} from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import { SPComponentLoader } from '@microsoft/sp-loader';
import { SPHttpClient, SPHttpClientResponse } from '@microsoft/sp-http';

import * as strings from 'ControlsInternalAuditWebPartStrings';
import ControlsInternalAudit, { DEFAULT_SIDE_GUTTER } from './components/ControlsInternalAudit';
import { IControlsInternalAuditProps } from './components/IControlsInternalAuditProps';
import { DEFAULT_CONTENT } from './data/siteContent';
import { IResourceLink, ISiteContent } from './models/ISiteContent';
import { ITrackerUser } from './models/ITracker';
import { DEFAULT_TRACKER_LIST_NAME, ITrackerService } from './services/ITrackerService';
import { LocalTrackerService } from './services/LocalTrackerService';
import { SharePointTrackerService } from './services/SharePointTrackerService';
import { ISPRest } from './services/SPRest';

/** Where the journey trackers are kept. */
export type TrackerSource = 'Local' | 'SharePoint';

export interface IControlsInternalAuditWebPartProps {
  /** Text next to the logo; empty = "Controls & Internal Audit". */
  siteTitle: string;
  /** Home page heading; empty = the default welcome title. */
  welcomeTitle: string;
  logoUrl: string;
  heroImageUrl: string;
  backgroundImageUrl: string;
  pageBackgroundImageUrl: string;
  /** Journey trackers: this browser (testing) or the SharePoint list. */
  trackerSource: TrackerSource;
  /** Tracker list title; empty = ControlsInternalAuditTracker. */
  trackerListName: string;
  /** Optional absolute URL of the site holding the tracker list; empty = current site. */
  trackerSiteUrl: string;
  /** Folder with the video files, e.g. /sites/cia/SiteAssets/videos (<key>.mp4 and <key>.vtt). */
  videoFolderUrl: string;
  /** Video link pattern with {id}, e.g. https://player.vimeo.com/video/{id} (used when no folder is set). */
  videoUrlTemplate: string;
  /** External link of the "A&A Onboarding" button. */
  onboardingUrl: string;
  /** External link of the "A&A Learning Page" button. */
  learningPageUrl: string;
  /** Same look on every screen resolution (page scaled to the screen width; browser zoom still zooms). */
  fitToWidth: boolean;
  /** Side bar width on each side at 100% zoom, % of the screen width. */
  sideGutter: number;
  /** Side bar colour (any CSS colour); empty = transparent. */
  gutterColor: string;
}

const FONT_URL: string = 'https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700;800&display=swap';

export default class ControlsInternalAuditWebPart extends BaseClientSideWebPart<IControlsInternalAuditWebPartProps> {
  private _root: Root | undefined;
  /** Created once, so the component sees the same object on every render. */
  private _currentUser: ITrackerUser | undefined;
  private _tracker: ITrackerService | undefined;
  private _trackerKey: string = '';

  protected onInit(): Promise<void> {
    try {
      SPComponentLoader.loadCss(FONT_URL);
    } catch {
      // Falls back to Segoe UI.
    }
    const user = this.context.pageContext.user;
    this._currentUser = {
      displayName: user.displayName,
      email: (user.email || user.loginName || '').toLowerCase()
    };
    return super.onInit();
  }

  public render(): void {
    const p: IControlsInternalAuditWebPartProps = this.properties;
    const urls: string[] = [p.onboardingUrl, p.learningPageUrl];
    const content: ISiteContent = {
      ...DEFAULT_CONTENT,
      siteTitle: (p.siteTitle || '').trim() || DEFAULT_CONTENT.siteTitle,
      welcomeTitle: (p.welcomeTitle || '').trim() || DEFAULT_CONTENT.welcomeTitle,
      resources: DEFAULT_CONTENT.resources.map(
        (r: IResourceLink, i: number): IResourceLink => ({ label: r.label, url: (urls[i] || r.url || '').trim() })
      )
    };

    const element: React.ReactElement<IControlsInternalAuditProps> = React.createElement(ControlsInternalAudit, {
      content,
      logoUrl: (p.logoUrl || '').trim() || undefined,
      heroImageUrl: (p.heroImageUrl || '').trim() || undefined,
      backgroundImageUrl: (p.backgroundImageUrl || '').trim() || undefined,
      pageBackgroundImageUrl: (p.pageBackgroundImageUrl || '').trim() || undefined,
      trackerService: this._getTrackerService(),
      currentUser: this._currentUser,
      videoFolderUrl: (p.videoFolderUrl || '').trim() || undefined,
      videoUrlTemplate: (p.videoUrlTemplate || '').trim() || undefined,
      // Older instances have no value yet: treat that as on.
      fitToWidth: p.fitToWidth !== false,
      sideGutter: typeof p.sideGutter === 'number' ? p.sideGutter : DEFAULT_SIDE_GUTTER,
      gutterColor: (p.gutterColor || '').trim()
    });

    if (!this._root) {
      this._root = createRoot(this.domElement);
    }
    this._root.render(element);
  }

  protected onDispose(): void {
    if (this._root) {
      this._root.unmount();
      this._root = undefined;
    }
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }

  /** The tracker service (made again when the source or list changes). */
  private _getTrackerService(): ITrackerService {
    const p: IControlsInternalAuditWebPartProps = this.properties;
    const webUrl: string = (p.trackerSiteUrl || this.context.pageContext.web.absoluteUrl).trim();
    const listName: string = (p.trackerListName || DEFAULT_TRACKER_LIST_NAME).trim();
    const fromSharePoint: boolean = p.trackerSource !== 'Local';
    const key: string = fromSharePoint ? `sp|${webUrl}|${listName}` : `local|${webUrl}`;
    if (!this._tracker || key !== this._trackerKey) {
      this._trackerKey = key;
      this._tracker = fromSharePoint
        ? new SharePointTrackerService(this._rest, webUrl, listName)
        : new LocalTrackerService(`cia-local-tracker|${this.context.pageContext.web.absoluteUrl}`);
    }
    return this._tracker;
  }

  /** SharePoint REST calls for the services (reads, and writes with odata=nometadata). */
  private _rest: ISPRest = {
    get: (url: string): Promise<unknown> => this._fetchJson(url),
    post: async (
      url: string,
      body: unknown,
      headers?: Record<string, string>,
      keepalive?: boolean
    ): Promise<unknown> => {
      const response: SPHttpClientResponse = await this.context.spHttpClient.post(url, SPHttpClient.configurations.v1, {
        headers: {
          Accept: 'application/json;odata=nometadata',
          'Content-Type': 'application/json;odata=nometadata',
          'odata-version': '',
          ...(headers || {})
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        keepalive
      });
      if (!response.ok) {
        throw await this._readError(response);
      }
      const text: string = response.status === 204 ? '' : await response.text();
      return text ? JSON.parse(text) : undefined;
    }
  };

  private _fetchJson = async (url: string): Promise<unknown> => {
    const response: SPHttpClientResponse = await this.context.spHttpClient.get(url, SPHttpClient.configurations.v1, {
      headers: { Accept: 'application/json;odata=nometadata', 'odata-version': '' }
    });
    if (!response.ok) {
      throw await this._readError(response);
    }
    return response.json();
  };

  /** "404 List 'X' does not exist ..." from a failed response. */
  private async _readError(response: SPHttpClientResponse): Promise<Error> {
    let detail: string = response.statusText;
    try {
      const body = (await response.json()) as {
        error?: { message?: string | { value?: string } };
        'odata.error'?: { message?: { value?: string } };
      };
      const raw =
        (body && body.error && body.error.message) || (body && body['odata.error'] && body['odata.error'].message);
      const text: string | undefined = typeof raw === 'string' ? raw : raw && raw.value;
      if (text) {
        detail = text;
      }
    } catch {
      // ignore body parse errors
    }
    return new Error(`${response.status} ${detail}`);
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    const trackerSources: IPropertyPaneDropdownOption[] = [
      { key: 'SharePoint', text: strings.TrackerSourceSharePoint },
      { key: 'Local', text: strings.TrackerSourceLocal }
    ];
    const trackerInSharePoint: boolean = this.properties.trackerSource !== 'Local';
    return {
      pages: [
        {
          header: { description: strings.PropertyPaneDescription },
          groups: [
            {
              groupName: strings.DisplayGroupName,
              groupFields: [
                PropertyPaneTextField('siteTitle', {
                  label: strings.SiteTitleFieldLabel,
                  placeholder: DEFAULT_CONTENT.siteTitle
                }),
                PropertyPaneTextField('welcomeTitle', {
                  label: strings.WelcomeTitleFieldLabel,
                  placeholder: DEFAULT_CONTENT.welcomeTitle,
                  multiline: true
                }),
                PropertyPaneTextField('logoUrl', {
                  label: strings.LogoUrlFieldLabel,
                  placeholder: strings.ImageUrlPlaceholder
                }),
                PropertyPaneTextField('heroImageUrl', {
                  label: strings.HeroImageUrlFieldLabel,
                  placeholder: strings.ImageUrlPlaceholder
                }),
                PropertyPaneTextField('backgroundImageUrl', {
                  label: strings.BackgroundImageUrlFieldLabel,
                  placeholder: strings.ImageUrlPlaceholder
                }),
                PropertyPaneTextField('pageBackgroundImageUrl', {
                  label: strings.PageBackgroundImageUrlFieldLabel,
                  placeholder: strings.ImageUrlPlaceholder
                })
              ]
            },
            {
              groupName: strings.LinksGroupName,
              groupFields: [
                PropertyPaneTextField('onboardingUrl', {
                  label: strings.OnboardingUrlFieldLabel,
                  placeholder: 'https://…'
                }),
                PropertyPaneTextField('learningPageUrl', {
                  label: strings.LearningPageUrlFieldLabel,
                  placeholder: 'https://…'
                })
              ]
            },
            {
              groupName: strings.MediaGroupName,
              groupFields: [
                PropertyPaneTextField('videoFolderUrl', {
                  label: strings.VideoFolderUrlFieldLabel,
                  description: strings.VideoFolderUrlDescription,
                  placeholder: '/sites/<site>/SiteAssets/videos'
                }),
                PropertyPaneTextField('videoUrlTemplate', {
                  label: strings.VideoUrlTemplateFieldLabel,
                  placeholder: 'https://player.vimeo.com/video/{id}'
                }),
                PropertyPaneDropdown('trackerSource', {
                  label: strings.TrackerSourceFieldLabel,
                  options: trackerSources,
                  selectedKey: this.properties.trackerSource || 'SharePoint'
                }),
                PropertyPaneTextField('trackerListName', {
                  label: strings.TrackerListNameFieldLabel,
                  placeholder: DEFAULT_TRACKER_LIST_NAME,
                  disabled: !trackerInSharePoint
                }),
                PropertyPaneTextField('trackerSiteUrl', {
                  label: strings.TrackerSiteUrlFieldLabel,
                  placeholder: strings.TrackerSiteUrlPlaceholder,
                  disabled: !trackerInSharePoint
                })
              ]
            },
            {
              groupName: strings.LayoutGroupName,
              groupFields: [
                PropertyPaneToggle('fitToWidth', {
                  label: strings.FitToWidthFieldLabel,
                  onText: strings.FitToWidthOn,
                  offText: strings.FitToWidthOff,
                  checked: this.properties.fitToWidth !== false
                }),
                PropertyPaneSlider('sideGutter', {
                  label: strings.SideGutterFieldLabel,
                  min: 0,
                  max: 20,
                  step: 1,
                  showValue: true,
                  value:
                    typeof this.properties.sideGutter === 'number' ? this.properties.sideGutter : DEFAULT_SIDE_GUTTER,
                  disabled: this.properties.fitToWidth === false
                }),
                PropertyPaneTextField('gutterColor', {
                  label: strings.GutterColorFieldLabel,
                  placeholder: strings.GutterColorPlaceholder,
                  disabled: this.properties.fitToWidth === false
                })
              ]
            }
          ]
        }
      ]
    };
  }
}
