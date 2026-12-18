import * as React from 'react';
import styles from './ContentPage.module.scss';
import { IContentPage, IPageTab } from '../../models/IPages';
import { hrefFor, playHref, tabPath } from '../../router/useHashRoute';
import { ContentPanel } from '../ContentPanel/ContentPanel';
import { ContentBlocks } from '../ContentBlocks/ContentBlocks';

export interface IContentPageProps {
  page: IContentPage;
  /** Tab slug from the route ('' = the first tab). */
  tab: string;
}

/**
 * Terminal 1, Foundational and Role-Specific Flight Paths: intro text, the video button, then either the content
 * or the left-hand tabs. Every tab has its own route, like the separate sub-pages of the server site.
 */
export const ContentPage = React.memo(function ContentPage({ page, tab }: IContentPageProps): React.ReactElement {
  const tabs: IPageTab[] = page.tabs || [];
  const activeTab: IPageTab | undefined = tabs.filter((t) => t.slug === tab)[0] || tabs[0];
  const pagePath: string = activeTab ? tabPath(page.path, activeTab.slug) : page.path;

  return (
    <ContentPanel title={page.title}>
      <p className={styles.intro}>{page.intro}</p>

      {page.videoKey && page.videoButtonLabel && (
        <a className={styles.videoButton} href={playHref(pagePath, page.videoKey)}>
          {page.videoButtonLabel}
        </a>
      )}

      {page.blocks && (
        <div className={styles.content}>
          <ContentBlocks blocks={page.blocks} pagePath={pagePath} />
        </div>
      )}

      {activeTab && (
        <div className={styles.tabbed}>
          <nav className={styles.tabs} aria-label={`${page.title} sections`}>
            {tabs.map((t) => {
              const active: boolean = t === activeTab;
              return (
                <a
                  key={t.slug}
                  className={[styles.tab, active ? styles.tabActive : ''].join(' ')}
                  href={hrefFor(tabPath(page.path, t.slug))}
                  aria-current={active ? 'page' : undefined}
                >
                  {t.label}
                </a>
              );
            })}
          </nav>
          <div className={styles.tabContent}>
            <ContentBlocks blocks={activeTab.blocks} pagePath={pagePath} />
          </div>
        </div>
      )}
    </ContentPanel>
  );
});
