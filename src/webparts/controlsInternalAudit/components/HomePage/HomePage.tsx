import * as React from 'react';
import styles from './HomePage.module.scss';
import { IKiosk, IResourceLink } from '../../models/ISiteContent';
import { KioskCard } from '../KioskCard/KioskCard';
import { GlobeArt } from '../Art/GlobeArt';
import { PlaneSilhouette } from '../Art/PlaneSilhouette';
import { ResourceButton } from './ResourceButton';

export interface IHomePageProps {
  welcomeTitle: string;
  welcomeText: string;
  kiosks: IKiosk[];
  resourcesTitle: string;
  resources: IResourceLink[];
  /** Optional picture for the round artwork; drawn when empty. */
  heroImageUrl?: string;
}

/**
 * Home page: welcome text and round artwork, the bouncing arrow that scrolls to the kiosks,
 * the three kiosks, and the additional resources buttons.
 */
export const HomePage = React.memo(function HomePage({
  welcomeTitle,
  welcomeText,
  kiosks,
  resourcesTitle,
  resources,
  heroImageUrl
}: IHomePageProps): React.ReactElement {
  const kiosksRef = React.useRef<HTMLDivElement>(null);

  const scrollToKiosks = React.useCallback((): void => {
    if (kiosksRef.current) {
      kiosksRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className={styles.home}>
      <section className={styles.welcome}>
        <div className={styles.welcomeText}>
          <h1 className={styles.title}>{welcomeTitle}</h1>
          <div className={styles.rule} aria-hidden="true">
            <span className={styles.ruleLine} />
            <PlaneSilhouette className={styles.rulePlane} />
          </div>
          <p className={styles.text}>{welcomeText}</p>
        </div>
        <div className={styles.art} aria-hidden="true">
          {heroImageUrl ? (
            <img className={styles.artImage} src={heroImageUrl} alt="" />
          ) : (
            <GlobeArt className={styles.artImage} />
          )}
        </div>
      </section>

      <div className={styles.cue}>
        <button type="button" className={styles.cueButton} onClick={scrollToKiosks} aria-label="Scroll down">
          <svg className={styles.cueIcon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M4 7 L12 19 L20 7 L12 11 Z" />
          </svg>
        </button>
      </div>

      <div className={styles.kiosks} ref={kiosksRef}>
        {kiosks.map((kiosk, i) => (
          <KioskCard
            key={kiosk.path}
            kiosk={kiosk}
            sidePanel={kiosks.length > 1 && i === kiosks.length - 1 ? 'left' : 'right'}
          />
        ))}
      </div>

      <section className={styles.resources}>
        <h2 className={styles.resourcesTitle}>{resourcesTitle}</h2>
        <div className={styles.resourceButtons}>
          {resources.map((resource) => (
            <ResourceButton key={resource.label} link={resource} />
          ))}
        </div>
      </section>
    </div>
  );
});
