import * as React from 'react';

export interface IArtProps {
  className?: string;
}

/** Dark airliner seen from the side, flying right (end of the line under the welcome title). */
export const PlaneSilhouette = React.memo(function PlaneSilhouette({ className }: IArtProps): React.ReactElement {
  return (
    <svg className={className} viewBox="0 0 120 40" aria-hidden="true" focusable="false">
      <g fill="#141c2b">
        <path d="M5 22 C22 20 62 18 96 18 C108 18 116 20 119 22.5 C116 24.5 108 25.5 96 25.5 L30 26.5 C18 26.5 9 25 5 22 Z" />
        <path d="M6 22.5 L1 7 L9 7 L24 21 Z" />
        <path d="M3 21 L0 17 L7 17 L14 21 Z" />
        <path d="M48 23.5 L74 23 L58 37 L51 37 Z" />
        <path d="M58 19 L69 19 L62 11.5 L58.5 11.5 Z" />
      </g>
    </svg>
  );
});
