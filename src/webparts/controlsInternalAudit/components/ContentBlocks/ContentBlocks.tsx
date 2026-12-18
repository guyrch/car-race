import * as React from 'react';
import styles from './ContentBlocks.module.scss';
import { ContentBlock, IListLink } from '../../models/IPages';
import { playHref } from '../../router/useHashRoute';
import { LinkButton } from '../common/LinkButton';
import { RichText } from '../common/RichText';

export interface IContentBlocksProps {
  blocks: ContentBlock[];
  /** Route of the page, so video links play over it. */
  pagePath: string;
}

function listLinkHref(link: IListLink, pagePath: string): string {
  return link.videoKey ? playHref(pagePath, link.videoKey) : link.url || '';
}

function renderBlock(block: ContentBlock, key: number, pagePath: string): React.ReactElement {
  switch (block.kind) {
    case 'text':
      return (
        <p key={key} className={styles.text}>
          <RichText text={block.text} />
        </p>
      );
    case 'heading':
      return (
        <p key={key} className={styles.heading}>
          {block.text}
        </p>
      );
    case 'bullets':
      return (
        <ul key={key} className={styles.bullets}>
          {block.items.map((item, i) => (
            <li key={i}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      );
    case 'numbered':
      return (
        <ol key={key} className={styles.numbered}>
          {block.items.map((item, i) => (
            <li key={i}>
              <RichText text={item} />
            </li>
          ))}
        </ol>
      );
    case 'links':
      return (
        <ul key={key} className={styles.links}>
          {block.items.map((link, i) => (
            <li key={i}>
              <LinkButton className={styles.link} href={listLinkHref(link, pagePath)}>
                {link.label}
              </LinkButton>
              {link.suffix}
            </li>
          ))}
        </ul>
      );
    case 'tiles':
      return (
        <div key={key} className={styles.tiles}>
          {block.items.map((tile) => (
            <LinkButton key={tile.label} className={styles.tile} href={tile.url}>
              {tile.label}
            </LinkButton>
          ))}
        </div>
      );
    case 'box':
      return (
        <fieldset key={key} className={[styles.box, block.legend ? styles.boxWithLegend : ''].join(' ')}>
          {block.legend && <legend className={styles.legend}>{block.legend}</legend>}
          {block.button && (
            <LinkButton className={styles.boxButton} href={block.button.url}>
              {block.button.label}
            </LinkButton>
          )}
          {block.blocks.map((inner, i) => renderBlock(inner, i, pagePath))}
        </fieldset>
      );
    default:
      return <React.Fragment key={key} />;
  }
}

/** Renders page content: paragraphs, lists, link lists, tiles and "Start here" boxes. */
export const ContentBlocks = React.memo(function ContentBlocks({ blocks, pagePath }: IContentBlocksProps): React.ReactElement {
  return <>{blocks.map((block, i) => renderBlock(block, i, pagePath))}</>;
});
