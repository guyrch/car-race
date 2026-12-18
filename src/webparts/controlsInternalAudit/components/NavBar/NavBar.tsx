import * as React from 'react';
import styles from './NavBar.module.scss';
import { IPageLink } from '../../models/ISiteContent';
import { hrefFor } from '../../router/useHashRoute';

export interface INavBarProps {
  pages: IPageLink[];
  /** Route shown now; its link is marked as the current page. */
  activePath: string;
}

/** Page links under the black bar. The current page is bold and underlined. */
export const NavBar = React.memo(function NavBar({ pages, activePath }: INavBarProps): React.ReactElement {
  return (
    <nav className={styles.nav} aria-label="Site">
      <ul className={styles.list}>
        {pages.map((page) => {
          const active: boolean = page.path === activePath;
          return (
            <li key={page.path} className={styles.item}>
              <a
                className={[styles.link, active ? styles.active : ''].join(' ')}
                href={hrefFor(page.path)}
                aria-current={active ? 'page' : undefined}
              >
                {page.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
});
