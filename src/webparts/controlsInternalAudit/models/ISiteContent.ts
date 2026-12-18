/** One page of the site, reached from the nav bar (and, for some, a kiosk on the Home page). */
export interface IPageLink {
  /** Route path, e.g. '/terminal-1'. '/' is the Home page. */
  path: string;
  /** Text in the nav bar. */
  label: string;
}

/** Icon drawn on a kiosk screen when no image URL is given. */
export type KioskIcon = 'luggage' | 'ticket' | 'airplane';

/** A kiosk on the Home page: a big tile that opens one of the pages. */
export interface IKiosk {
  /** Route the kiosk opens. */
  path: string;
  /** Title on the kiosk screen; '\n' breaks the line. */
  title: string;
  icon: KioskIcon;
  /** Optional picture for the screen (replaces the drawn icon). */
  iconUrl?: string;
}

/** A white button under "Additional Audit & Assurance Learning Resources". */
export interface IResourceLink {
  label: string;
  url: string;
}

/** Everything the site shows that is text or a link. */
export interface ISiteContent {
  /** Text next to the logo in the black top bar. */
  siteTitle: string;
  pages: IPageLink[];
  welcomeTitle: string;
  welcomeText: string;
  kiosks: IKiosk[];
  resourcesTitle: string;
  resources: IResourceLink[];
  /** Footer paragraphs; a {link} placeholder becomes footerLink. */
  footerParagraphs: string[];
  footerLink: IResourceLink;
  copyright: string;
}
