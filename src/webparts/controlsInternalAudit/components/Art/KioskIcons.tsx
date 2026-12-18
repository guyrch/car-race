import * as React from 'react';
import { KioskIcon as KioskIconName } from '../../models/ISiteContent';
import { IArtProps } from './PlaneSilhouette';

/** Suitcase with a shield badge and a small plane (Terminal 1). */
function Luggage(): React.ReactElement {
  return (
    <g>
      <rect x="66" y="10" width="28" height="12" rx="5" fill="none" stroke="#9fb3c4" strokeWidth="4" />
      <rect x="52" y="20" width="58" height="82" rx="10" fill="#c9d7e2" stroke="#8ea4b7" strokeWidth="2" />
      <g stroke="#9fb3c4" strokeWidth="3">
        <path d="M64 26 V96 M74 26 V96 M84 26 V96 M94 26 V96 M102 26 V96" />
      </g>
      <g fill="#33414f">
        <circle cx="62" cy="108" r="5" />
        <circle cx="100" cy="108" r="5" />
      </g>
      {/* shield */}
      <path d="M32 58 L52 50 L72 58 V72 C72 86 62 94 52 98 C42 94 32 86 32 72 Z" fill="#2c6db3" stroke="#e8f1fa" strokeWidth="3" />
      <rect x="44" y="68" width="16" height="12" rx="4" fill="#e8f1fa" />
      {/* small plane */}
      <g fill="#3d8be0" stroke="#e8f1fa" strokeWidth="1">
        <path d="M96 40 L132 14 C136 12 139 14 137 18 L108 50 Z" />
        <path d="M112 30 L134 34 L130 40 L108 38 Z" />
        <path d="M104 40 L98 56 L104 56 L112 44 Z" />
      </g>
    </g>
  );
}

/** Boarding pass with a green badge (Foundational Flight Paths). */
function Ticket(): React.ReactElement {
  return (
    <g>
      <g transform="rotate(14 92 64)">
        <path
          d="M66 8 H122 V112 H66 L70 106 L66 100 L70 94 L66 88 L70 82 L66 76 L70 70 L66 64 L70 58 L66 52 L70 46 L66 40 L70 34 L66 28 L70 22 L66 16 Z"
          fill="#2c8c9a"
          stroke="#5fc6d1"
          strokeWidth="2"
        />
        <rect x="76" y="84" width="38" height="16" rx="2" fill="#eef4f6" />
        <path d="M80 20 H112 M80 28 H104" stroke="#9fe0e7" strokeWidth="3" />
      </g>
      {/* badge */}
      <g transform="translate(50 46)">
        <path
          d="M0 -26 L7 -20 L16 -22 L18 -13 L26 -8 L22 0 L26 8 L18 13 L16 22 L7 20 L0 26 L-7 20 L-16 22 L-18 13 L-26 8 L-22 0 L-26 -8 L-18 -13 L-16 -22 L-7 -20 Z"
          fill="#58a83c"
          stroke="#2f6e22"
          strokeWidth="1.5"
        />
        <circle r="14" fill="none" stroke="#e7f5dc" strokeWidth="2.5" />
        <path d="M-7 8 L7 -8" stroke="#e7f5dc" strokeWidth="3" strokeLinecap="round" />
        <circle cx="-5" cy="-5" r="3" fill="#e7f5dc" />
        <circle cx="5" cy="5" r="3" fill="#e7f5dc" />
      </g>
      <path d="M40 74 L30 104 L42 98 L50 108 L54 76 Z" fill="#2a54a8" />
    </g>
  );
}

/** Airliner in three-quarter view (Role-Specific Flight Paths). */
function Airplane(): React.ReactElement {
  return (
    <g>
      <path d="M14 76 C40 66 100 52 138 46 C150 44 156 48 154 54 C150 60 138 64 124 68 L34 92 C22 94 12 86 14 76 Z" fill="#eaf1f8" stroke="#7d93ab" strokeWidth="1.5" />
      <path d="M118 50 C130 46 144 44 150 47 C146 52 136 54 124 56 Z" fill="#2f5f9e" />
      <path d="M20 76 L8 46 L20 46 L44 72 Z" fill="#2f6fbe" stroke="#7d93ab" strokeWidth="1" />
      <path d="M60 70 L104 30 L116 32 L88 74 Z" fill="#d9e4ef" stroke="#7d93ab" strokeWidth="1" />
      <path d="M70 80 L98 112 L110 110 L90 76 Z" fill="#c7d5e3" stroke="#7d93ab" strokeWidth="1" />
      <g fill="#2f5f9e">
        <ellipse cx="88" cy="56" rx="9" ry="5" />
        <ellipse cx="90" cy="92" rx="9" ry="5" />
      </g>
      <g fill="#33506f">
        <circle cx="54" cy="78" r="1.6" />
        <circle cx="62" cy="76" r="1.6" />
        <circle cx="70" cy="74" r="1.6" />
        <circle cx="78" cy="72" r="1.6" />
        <circle cx="96" cy="67" r="1.6" />
        <circle cx="104" cy="65" r="1.6" />
        <circle cx="112" cy="63" r="1.6" />
      </g>
      <path d="M24 84 C60 76 110 64 150 52" stroke="#3a7bd5" strokeWidth="2" fill="none" />
    </g>
  );
}

export interface IKioskIconProps extends IArtProps {
  icon: KioskIconName;
}

/** Picture on a kiosk screen. */
export const KioskIcon = React.memo(function KioskIcon({ icon, className }: IKioskIconProps): React.ReactElement {
  return (
    <svg className={className} viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      {icon === 'luggage' ? <Luggage /> : icon === 'ticket' ? <Ticket /> : <Airplane />}
    </svg>
  );
});
