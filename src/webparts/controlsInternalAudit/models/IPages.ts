import { IResourceLink } from './ISiteContent';

/** A link in a bulleted list: an external page, or a video that opens in the video overlay. */
export interface IListLink {
  label: string;
  /** External address; empty = not added yet (shown without a link). */
  url?: string;
  /** Key of a video in data/videos.ts; opens the video overlay instead of a page. */
  videoKey?: string;
  /** Plain text after the link, e.g. '—Job Aid'. */
  suffix?: string;
}

/**
 * A piece of page content. Text supports **bold**.
 * - text: a paragraph; heading: a bold line; bullets / numbered: lists of text
 * - links: bulleted links; tiles: grid of link buttons
 * - box: bordered box with an optional legend ("Start here:"), an optional button and its own content
 */
export type ContentBlock =
  | { kind: 'text'; text: string }
  | { kind: 'heading'; text: string }
  | { kind: 'bullets'; items: string[] }
  | { kind: 'numbered'; items: string[] }
  | { kind: 'links'; items: IListLink[] }
  | { kind: 'tiles'; items: IResourceLink[] }
  | { kind: 'box'; legend?: string; button?: IResourceLink; blocks: ContentBlock[] };

/** A tab of a flight path page (left-hand buttons). */
export interface IPageTab {
  /** Route segment after the page path; '' for the default tab. */
  slug: string;
  label: string;
  blocks: ContentBlock[];
}

/** A page shown in the framed panel: title, intro, video button, then content or tabs. */
export interface IContentPage {
  /** Route path, e.g. '/terminal-1'. */
  path: string;
  title: string;
  intro: string;
  videoKey?: string;
  videoButtonLabel?: string;
  /** Content under the video button (pages without tabs). */
  blocks?: ContentBlock[];
  /** Left-hand tabs, each with its own route. */
  tabs?: IPageTab[];
}

/** A video played in the overlay. */
export interface IVideo {
  key: string;
  /** Title lines of the opening card (shown until the video plays, or when no link is set). */
  posterTitle: string[];
  /** Video id on the video host (from the server site's links); used with the web part's video link pattern. */
  sourceId?: string;
  /** Full video address (overrides the video folder and sourceId): an .mp4 file or an embeddable player page. */
  url?: string;
  /** Captions file (.vtt) for url; with the video folder it is <folder>/<key>.vtt. */
  captionsUrl?: string;
  /** Placeholder image shown with the play button before the video starts; with the video folder it is <folder>/<key>.jpg. */
  posterUrl?: string;
}

export type EpisodeTag = 'terminal1' | 'foundational';

/** A Cruising Altitude podcast episode (a card that plays its video). */
export interface IEpisode {
  videoKey: string;
  title: string;
  description: string;
  tag: EpisodeTag;
}
