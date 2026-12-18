import * as React from 'react';

export interface IRichTextProps {
  /** Text where **this** is bold. */
  text: string;
}

/** Text with **bold** parts. */
export const RichText = React.memo(function RichText({ text }: IRichTextProps): React.ReactElement {
  const parts: string[] = text.split('**');
  return (
    <>
      {parts.map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : <React.Fragment key={i}>{part}</React.Fragment>))}
    </>
  );
});
