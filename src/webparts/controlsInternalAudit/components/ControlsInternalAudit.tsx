import * as React from 'react';
import styles from './ControlsInternalAudit.module.scss';
import { IControlsInternalAuditProps } from './IControlsInternalAuditProps';
import { IPageLink } from '../models/ISiteContent';
import { IContentPage, IVideo } from '../models/IPages';
import { DESIGN_WIDTH, useFitToWidth } from '../hooks/useFitToWidth';
import { HOME_PATH, hrefFor, IRoute, parseRoute, useHashRoute } from '../router/useHashRoute';
import { ROUTES } from '../data/siteContent';
import { CONTENT_PAGES } from '../data/pages';
import { findVideo } from '../data/videos';
import { SiteHeader } from './SiteHeader/SiteHeader';
import { NavBar } from './NavBar/NavBar';
import { HomePage } from './HomePage/HomePage';
import { ContentPage } from './ContentPage/ContentPage';
import { PodcastsPage } from './PodcastsPage/PodcastsPage';
import { TrackerPage } from './TrackerPage/TrackerPage';
import { SiteFooter } from './SiteFooter/SiteFooter';
import { VideoOverlay } from './VideoOverlay/VideoOverlay';
import { ITrackerService } from '../services/ITrackerService';
import { LocalTrackerService } from '../services/LocalTrackerService';

/** Default width of each side bar, % of the screen width (0: the page fills the web part). */
export const DEFAULT_SIDE_GUTTER: number = 0;

/**
 * The whole site: black top bar, sticky nav bar, the page of the current route, the footer,
 * and a video over everything when the route ends in /play/<video>.
 * Pages are hash routes (#/foundational-flight-paths/control-essentials), so every page and tab has its own
 * address and Back works.
 */
const ControlsInternalAudit = React.memo(function ControlsInternalAudit(
  props: IControlsInternalAuditProps
): React.ReactElement {
  const { content, logoUrl, heroImageUrl, backgroundImageUrl, pageBackgroundImageUrl } = props;

  // "Same look on every screen resolution": scale the whole page to the screen width (see useFitToWidth).
  const frameRef = React.useRef<HTMLDivElement>(null);
  const scale: number | undefined = useFitToWidth(frameRef, {
    enabled: props.fitToWidth !== false,
    sideGutterPercent: props.sideGutter === undefined ? DEFAULT_SIDE_GUTTER : props.sideGutter
  });

  // Without a tracker service (local testing), trackers are kept in this browser.
  const [localTracker] = React.useState<ITrackerService>(() => new LocalTrackerService('cia-local-tracker'));
  const trackerService: ITrackerService = props.trackerService || localTracker;

  const route: IRoute = parseRoute(useHashRoute());
  // Unknown routes show the Home page.
  const navPage: IPageLink | undefined = content.pages.filter((p) => p.path === route.section)[0];
  const section: string = navPage ? navPage.path : HOME_PATH;
  const isHome: boolean = section === HOME_PATH;
  const pagePath: string = navPage ? route.pagePath : HOME_PATH;
  const contentPage: IContentPage | undefined = CONTENT_PAGES.filter((p) => p.path === section)[0];
  const video: IVideo | undefined = route.videoKey ? findVideo(route.videoKey) : undefined;

  // A new page or tab starts at its top. Not on the first render (a deep link keeps the SharePoint page
  // where it is), and not when a video opens over the page.
  const firstRender = React.useRef<boolean>(true);
  React.useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (frameRef.current) {
      frameRef.current.scrollIntoView({ block: 'start' });
    }
  }, [pagePath]);

  const photo: string | undefined = isHome ? backgroundImageUrl : pageBackgroundImageUrl;
  const usesBackdrop: boolean = section !== ROUTES.progress;
  const pageClass: string = [
    styles.page,
    !usesBackdrop ? styles.plain : isHome ? styles.homeBackdrop : styles.terminalBackdrop,
    usesBackdrop && photo ? styles.photo : ''
  ]
    .join(' ')
    .trim();
  const pageStyle: React.CSSProperties | undefined = usesBackdrop && photo ? { backgroundImage: `url("${photo}")` } : undefined;
  const rootStyle: React.CSSProperties | undefined = scale ? { width: DESIGN_WIDTH, zoom: scale } : undefined;

  let page: React.ReactElement;
  if (contentPage) {
    page = <ContentPage page={contentPage} tab={route.tab} />;
  } else if (section === ROUTES.podcasts) {
    page = <PodcastsPage pagePath={pagePath} />;
  } else if (section === ROUTES.progress) {
    page = <TrackerPage service={trackerService} user={props.currentUser} />;
  } else {
    page = (
      <HomePage
        welcomeTitle={content.welcomeTitle}
        welcomeText={content.welcomeText}
        kiosks={content.kiosks}
        resourcesTitle={content.resourcesTitle}
        resources={content.resources}
        heroImageUrl={heroImageUrl}
      />
    );
  }

  return (
    <div
      ref={frameRef}
      className={styles.frame}
      style={scale && props.gutterColor ? { background: props.gutterColor } : undefined}
    >
      <div className={[styles.root, scale ? styles.fitted : ''].join(' ')} style={rootStyle}>
        <div className={pageClass} style={pageStyle}>
          <SiteHeader siteTitle={content.siteTitle} homeHref={hrefFor(HOME_PATH)} logoUrl={logoUrl} />
          <NavBar pages={content.pages} activePath={section} />
          <main className={styles.main}>{page}</main>
          <SiteFooter paragraphs={content.footerParagraphs} link={content.footerLink} copyright={content.copyright} />
        </div>
      </div>
      {video && (
        <VideoOverlay
          video={video}
          closeHref={hrefFor(pagePath)}
          videoFolderUrl={props.videoFolderUrl}
          videoUrlTemplate={props.videoUrlTemplate}
        />
      )}
    </div>
  );
});

export default ControlsInternalAudit;
