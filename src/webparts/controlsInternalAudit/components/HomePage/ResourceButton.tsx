import * as React from 'react';
import styles from './HomePage.module.scss';
import { IResourceLink } from '../../models/ISiteContent';

export interface IResourceButtonProps {
  link: IResourceLink;
}

/** White button to an external page; it opens in a new tab and lifts slightly when hovered. */
export const ResourceButton = React.memo(function ResourceButton({ link }: IResourceButtonProps): React.ReactElement {
  const url: string = (link.url || '').trim();

  if (!url) {
    // Address not added yet: same look, no link.
    return (
      <a className={styles.resourceButton} role="link" aria-disabled="true" title="Link coming soon">
        {link.label}
      </a>
    );
  }

  return (
    <a className={styles.resourceButton} href={url} target="_blank" rel="noopener noreferrer">
      {link.label}
    </a>
  );
});
