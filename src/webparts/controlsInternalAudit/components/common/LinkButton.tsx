import * as React from 'react';

export interface ILinkButtonProps {
  /** External address. Empty = not added yet: same look, no link. A '#…' route stays in this tab. */
  href: string;
  className?: string;
  children: React.ReactNode;
}

/** A link that opens an external page in a new tab (or a route in this tab), or a placeholder when it has no address yet. */
export const LinkButton = React.memo(function LinkButton({ href, className, children }: ILinkButtonProps): React.ReactElement {
  const url: string = (href || '').trim();

  if (!url) {
    return (
      <a className={className} role="link" aria-disabled="true" title="Link coming soon">
        {children}
      </a>
    );
  }

  const isRoute: boolean = url.charAt(0) === '#';
  return (
    <a
      className={className}
      href={url}
      target={isRoute ? undefined : '_blank'}
      rel={isRoute ? undefined : 'noopener noreferrer'}
    >
      {children}
    </a>
  );
});
