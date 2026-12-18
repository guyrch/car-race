import * as React from 'react';

/** Route path of the Home page. */
export const HOME_PATH: string = '/';

/**
 * The route in a location hash: '#/terminal-1' -> '/terminal-1'. Anything that is not a route
 * (no hash, or an in-page anchor such as '#top') is the Home page.
 */
export function pathFromHash(hash: string): string {
  if (hash.indexOf('#/') !== 0) {
    return HOME_PATH;
  }
  // Drop a query string and a trailing slash: '#/terminal-1/?x=1' -> '/terminal-1'.
  let path: string = hash.substring(1).split('?')[0];
  if (path.length > 1 && path.charAt(path.length - 1) === '/') {
    path = path.substring(0, path.length - 1);
  }
  return path.toLowerCase();
}

/** The href that opens a route: '/terminal-1' -> '#/terminal-1'. */
export function hrefFor(path: string): string {
  return `#${path}`;
}

/**
 * Hash router (no library): the page shown follows `location.hash`, so each page has its own address,
 * Back / Forward work, and the SharePoint page itself never reloads.
 *
 * Returns the current route path. Opening a route is a normal link to hrefFor(path).
 */
export function useHashRoute(): string {
  const [path, setPath] = React.useState<string>(() => pathFromHash(window.location.hash));

  React.useEffect(() => {
    const onChange = (): void => {
      setPath(pathFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onChange);
    // The hash may have changed between the first render and this effect.
    onChange();
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return path;
}

/** Route segment that opens a video over the page: '#/terminal-1/play/terminal-1-welcome'. */
const PLAY_SEGMENT: string = 'play';

/** A route split into its parts. */
export interface IRoute {
  /** Route of the page without the video part, e.g. '/foundational-flight-paths/control-essentials'. */
  pagePath: string;
  /** First segment, e.g. '/foundational-flight-paths' ('/' for Home): picks the page and the nav link. */
  section: string;
  /** Second segment (a tab of the page), '' for the default tab. */
  tab: string;
  /** Video shown over the page, '' for none. */
  videoKey: string;
}

/** Splits a route path: '/foundational-flight-paths/control-essentials/play/x' -> section, tab and video. */
export function parseRoute(path: string): IRoute {
  const segments: string[] = path.split('/').filter((s) => s.length > 0);
  const playAt: number = segments.indexOf(PLAY_SEGMENT);
  const pageSegments: string[] = playAt >= 0 ? segments.slice(0, playAt) : segments;
  return {
    pagePath: pageSegments.length ? `/${pageSegments.join('/')}` : HOME_PATH,
    section: pageSegments.length ? `/${pageSegments[0]}` : HOME_PATH,
    tab: pageSegments.length > 1 ? pageSegments[1] : '',
    videoKey: playAt >= 0 && segments.length > playAt + 1 ? segments[playAt + 1] : ''
  };
}

/** Route of a tab of a page: ('/x', '') -> '/x', ('/x', 'tab') -> '/x/tab'. */
export function tabPath(pagePath: string, slug: string): string {
  return slug ? `${pagePath}/${slug}` : pagePath;
}

/** Href that plays a video over the page at pagePath. */
export function playHref(pagePath: string, videoKey: string): string {
  return hrefFor(`${pagePath === HOME_PATH ? '' : pagePath}/${PLAY_SEGMENT}/${videoKey}`);
}
