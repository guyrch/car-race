import * as React from 'react';
import styles from './SiteHeader.module.scss';

export interface ISiteHeaderProps {
  /** Text after the logo, e.g. "Controls & Internal Audit". */
  siteTitle: string;
  /** Href of the logo (the Home page). */
  homeHref: string;
  /** Optional logo image; the logo is drawn as text when empty. */
  logoUrl?: string;
}

/** Black bar at the top: logo, divider and site title. */
export const SiteHeader = React.memo(function SiteHeader({
  siteTitle,
  homeHref,
  logoUrl
}: ISiteHeaderProps): React.ReactElement {
  return (
    <div className={styles.bar}>
      <div className={styles.inner}>
        <a className={styles.logo} href={homeHref} aria-label="Home">
          {logoUrl ? (
            <img className={styles.logoImage} src={logoUrl} alt="Deloitte" />
          ) : (
            <span className={styles.logoText}>
              Deloitte<span className={styles.logoDot}>.</span>
            </span>
          )}
        </a>
        <span className={styles.divider} aria-hidden="true" />
        <span className={styles.siteTitle}>{siteTitle}</span>
      </div>
    </div>
  );
});
