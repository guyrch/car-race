import * as React from 'react';
import styles from './ContentPanel.module.scss';
import { HOME_PATH, hrefFor } from '../../router/useHashRoute';

export interface IContentPanelProps {
  title: string;
  children: React.ReactNode;
}

/**
 * The framed "departures screen" every inner page sits in: dark frame, blue title bar with
 * the Home button, and the light content area.
 */
export const ContentPanel = React.memo(function ContentPanel({ title, children }: IContentPanelProps): React.ReactElement {
  return (
    <section className={styles.panel}>
      <div className={styles.frame}>
        <header className={styles.header}>
          <h1 className={styles.title}>{title}</h1>
          <a className={styles.homeButton} href={hrefFor(HOME_PATH)}>
            Home
          </a>
        </header>
        <div className={styles.body}>{children}</div>
      </div>
    </section>
  );
});
