import * as React from 'react';
import styles from './PodcastsPage.module.scss';
import { EpisodeTag, IEpisode } from '../../models/IPages';
import { EPISODE_FILTERS, EPISODES, PODCASTS_TITLE, TAG_LABELS } from '../../data/podcasts';
import { playHref } from '../../router/useHashRoute';
import { ContentPanel } from '../ContentPanel/ContentPanel';

export interface IPodcastsPageProps {
  /** Route of the page, so episodes play over it. */
  pagePath: string;
}

interface IEpisodeCardProps {
  episode: IEpisode;
  href: string;
}

/** A blue episode card; opens the episode's video. */
const EpisodeCard = React.memo(function EpisodeCard({ episode, href }: IEpisodeCardProps): React.ReactElement {
  return (
    <a className={styles.card} href={href}>
      <span className={styles.cardTitle}>{episode.title}</span>
      <span className={styles.cardText}>{episode.description}</span>
      <span className={styles.tag}>{TAG_LABELS[episode.tag]}</span>
    </a>
  );
});

/** Cruising Altitude Podcasts: filter buttons and the episode cards. */
export const PodcastsPage = React.memo(function PodcastsPage({ pagePath }: IPodcastsPageProps): React.ReactElement {
  const [filter, setFilter] = React.useState<EpisodeTag | ''>('');
  const shown: IEpisode[] = filter ? EPISODES.filter((e) => e.tag === filter) : EPISODES;

  return (
    <ContentPanel title={PODCASTS_TITLE}>
      <div className={styles.filters} role="group" aria-label="Show episodes">
        {EPISODE_FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            className={[styles.filter, f.tag === filter ? styles.filterActive : ''].join(' ')}
            aria-pressed={f.tag === filter}
            onClick={() => setFilter(f.tag)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className={styles.grid}>
        {shown.map((episode) => (
          <EpisodeCard key={episode.videoKey} episode={episode} href={playHref(pagePath, episode.videoKey)} />
        ))}
      </div>
    </ContentPanel>
  );
});
