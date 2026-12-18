import * as React from 'react';
import styles from './KioskCard.module.scss';
import { IKiosk } from '../../models/ISiteContent';
import { hrefFor } from '../../router/useHashRoute';
import { KioskIcon } from '../Art/KioskIcons';

export interface IKioskCardProps {
  kiosk: IKiosk;
  /** Which side of the kiosk shows its dark side panel (the row is seen from the middle). Default right. */
  sidePanel?: 'left' | 'right';
}

/**
 * A check-in kiosk that opens one of the pages: teal frame, dark screen with the title and a picture,
 * and the stand below. It lights up when hovered or focused.
 */
export const KioskCard = React.memo(function KioskCard({ kiosk, sidePanel }: IKioskCardProps): React.ReactElement {
  const lines: string[] = kiosk.title.split('\n');

  return (
    <a className={styles.kiosk} href={hrefFor(kiosk.path)} aria-label={lines.join(' ')}>
      <span className={styles.head}>
        <span
          className={[styles.side, sidePanel === 'left' ? styles.sideLeft : ''].join(' ')}
          aria-hidden="true"
        />
        <span className={styles.bezel}>
          <span className={styles.screen}>
            <span className={styles.title}>
              {lines.map((line, i) => (
                <span key={i} className={styles.titleLine}>
                  {line}
                </span>
              ))}
            </span>
            {kiosk.iconUrl ? (
              <img className={styles.icon} src={kiosk.iconUrl} alt="" />
            ) : (
              <KioskIcon className={styles.icon} icon={kiosk.icon} />
            )}
          </span>
        </span>
      </span>
      <span className={styles.stand} aria-hidden="true" />
      <span className={styles.base} aria-hidden="true" />
    </a>
  );
});
