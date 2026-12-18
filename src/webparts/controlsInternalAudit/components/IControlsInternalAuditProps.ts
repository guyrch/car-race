import { ISiteContent } from '../models/ISiteContent';
import { ITrackerUser } from '../models/ITracker';
import { ITrackerService } from '../services/ITrackerService';

export interface IControlsInternalAuditProps {
  /** Text and links of the site. */
  content: ISiteContent;
  /** Optional logo image for the black top bar; drawn as text when empty. */
  logoUrl?: string;
  /** Optional picture for the round artwork on the Home page; drawn when empty. */
  heroImageUrl?: string;
  /** Optional background photo of the Home page (the airport scene); a painted backdrop when empty. */
  backgroundImageUrl?: string;
  /** Optional background photo of the inner pages (the terminal window scene); a painted backdrop when empty. */
  pageBackgroundImageUrl?: string;
  /** Where each person's journey tracker is kept (Download and Track Your Progress). Default: this browser. */
  trackerService?: ITrackerService;
  /** The signed-in person (the tracker is saved under their email). Keep the same object between renders. */
  currentUser?: ITrackerUser;
  /** Folder with the video files (e.g. Site Assets/videos): plays <folder>/<key>.mp4 with <key>.vtt captions. */
  videoFolderUrl?: string;
  /** Link pattern for the videos, with {id} for the video id, e.g. https://player.vimeo.com/video/{id}. */
  videoUrlTemplate?: string;
  /**
   * Keep the same look on every screen resolution (default true): the page is laid out at a fixed width
   * and scaled to the screen width. Browser zoom still makes it smaller or bigger.
   */
  fitToWidth?: boolean;
  /** Side bar on each side at 100% zoom, % of the screen width (0–20, default 0 = full width at any zoom). */
  sideGutter?: number;
  /** Colour of the side bars, any CSS colour. Empty = transparent. */
  gutterColor?: string;
}
