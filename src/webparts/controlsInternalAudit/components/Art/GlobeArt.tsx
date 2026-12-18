import * as React from 'react';
import { IArtProps } from './PlaneSilhouette';

let idCounter: number = 0;

/**
 * Round "radar" picture at the right of the welcome text: a runway towards the sea with a plane
 * taking off, inside glowing cyan rings. Drawn stand-in for the picture of the server site.
 */
export const GlobeArt = React.memo(function GlobeArt({ className }: IArtProps): React.ReactElement {
  // Unique ids, so two web parts on one page don't share gradients.
  const [id] = React.useState<string>(() => `ciaGlobe${++idCounter}`);

  return (
    <svg className={className} viewBox="0 0 320 320" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}Glow`} cx="50%" cy="50%" r="50%">
          <stop offset="55%" stopColor="#7ff3ff" stopOpacity="0.55" />
          <stop offset="72%" stopColor="#8fefff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}Sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2f86d6" />
          <stop offset="55%" stopColor="#8cc8ee" />
          <stop offset="100%" stopColor="#d9eef8" />
        </linearGradient>
        <linearGradient id={`${id}Land`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d8c78a" />
          <stop offset="100%" stopColor="#b9a56a" />
        </linearGradient>
        <clipPath id={`${id}Clip`}>
          <circle cx="160" cy="160" r="98" />
        </clipPath>
      </defs>

      <circle cx="160" cy="160" r="158" fill={`url(#${id}Glow)`} />

      {/* rings */}
      <g fill="none" stroke="#2cc9db" strokeLinecap="round">
        <circle cx="160" cy="160" r="140" strokeWidth="1.2" opacity="0.45" strokeDasharray="60 14 6 14" />
        <circle cx="160" cy="160" r="128" strokeWidth="5" opacity="0.55" strokeDasharray="150 40 90 30" />
        <circle cx="160" cy="160" r="118" strokeWidth="1.5" opacity="0.8" />
        <circle cx="160" cy="160" r="108" strokeWidth="6" opacity="0.9" stroke="#1aa6c0" />
        <path d="M160 6 V30 M160 290 V314 M6 160 H30 M290 160 H314" strokeWidth="2" opacity="0.6" />
      </g>

      {/* picture */}
      <g clipPath={`url(#${id}Clip)`}>
        <rect x="60" y="60" width="200" height="200" fill={`url(#${id}Sky)`} />
        <g fill="#ffffff" opacity="0.85">
          <ellipse cx="110" cy="104" rx="30" ry="9" />
          <ellipse cx="200" cy="96" rx="26" ry="7" />
          <ellipse cx="226" cy="120" rx="22" ry="6" />
        </g>
        <path d="M60 164 L96 140 L122 152 L150 136 L184 150 L214 138 L260 158 L260 175 L60 175 Z" fill="#5e8c8a" />
        <rect x="60" y="166" width="200" height="22" fill="#2a8fc6" />
        <path d="M60 188 H260 V260 H60 Z" fill={`url(#${id}Land)`} />
        <path d="M60 196 C90 186 110 200 132 190 L120 260 H60 Z" fill="#6fa04a" />
        <path d="M260 196 C230 188 212 202 190 192 L204 260 H260 Z" fill="#6fa04a" />
        <g fill="#3f7a35">
          <circle cx="80" cy="210" r="7" />
          <circle cx="96" cy="222" r="6" />
          <circle cx="238" cy="212" r="7" />
          <circle cx="224" cy="226" r="6" />
        </g>
        {/* runway */}
        <path d="M152 178 L168 178 L214 262 L106 262 Z" fill="#59606a" />
        <path d="M156 178 L164 178 L206 262 L114 262 Z" fill="#6b737d" />
        <g stroke="#f4cf3a" strokeWidth="2.4">
          <path d="M160 184 V192 M160 200 V212 M160 222 V238 M160 248 V262" />
        </g>
        <g stroke="#e9eef3" strokeWidth="1.4" opacity="0.8">
          <path d="M154 180 L118 262 M166 180 L202 262" />
        </g>
        {/* plane taking off */}
        <g fill="#f4f7fb" stroke="#425066" strokeWidth="0.8">
          <path d="M126 116 C140 112 176 108 196 108 C202 108 206 110 207 112 C205 114 200 115 194 115 L134 120 C128 120 125 118 126 116 Z" />
          <path d="M160 113 L182 98 L188 98 L174 114 Z" />
          <path d="M158 117 L180 130 L172 131 L150 118 Z" />
          <path d="M130 116 L124 104 L130 104 L140 114 Z" />
        </g>
      </g>

      <circle cx="160" cy="160" r="98" fill="none" stroke="#0e7e95" strokeWidth="3" />
    </svg>
  );
});
