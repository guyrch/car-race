import * as React from 'react';
import styles from './SiteFooter.module.scss';
import { IResourceLink } from '../../models/ISiteContent';

export interface ISiteFooterProps {
  /** Paragraphs of the legal notice; {link} is replaced by `link`. */
  paragraphs: string[];
  link: IResourceLink;
  copyright: string;
}

/** Black footer with the legal notice and the copyright line. */
export const SiteFooter = React.memo(function SiteFooter({
  paragraphs,
  link,
  copyright
}: ISiteFooterProps): React.ReactElement {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        {paragraphs.map((text, i) => {
          const parts: string[] = text.split('{link}');
          return (
            <p key={i} className={styles.text}>
              {parts.map((part, j) => (
                <React.Fragment key={j}>
                  {j > 0 && (
                    <a className={styles.link} href={link.url} target="_blank" rel="noopener noreferrer">
                      {link.label}
                    </a>
                  )}
                  {part}
                </React.Fragment>
              ))}
            </p>
          );
        })}
        <p className={styles.text}>{copyright}</p>
      </div>
    </footer>
  );
});
