import React from 'react';
import type { PreferenceAxis } from '../../../appearance';

interface AppearanceOptionGlyphProps {
  axis: PreferenceAxis;
  value: string;
}

const SVG_PROPS = {
  className: 'h-3.5 w-3.5 shrink-0',
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

/**
 * Tiny monochrome emblem placed inside each micro-tuning option so the
 * visual language of the choice is recognizable before and after selecting.
 */
export const AppearanceOptionGlyph: React.FC<AppearanceOptionGlyphProps> = ({
  axis,
  value,
}) => {
  if (axis === 'type') {
    return (
      <svg {...SVG_PROPS} fill="currentColor" stroke="none">
        <text
          x="8"
          y="12"
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="600"
          fontFamily={
            value === 'editorial'
              ? 'Georgia, "Times New Roman", serif'
              : 'var(--font-ui)'
          }
        >
          Aa
        </text>
      </svg>
    );
  }

  if (axis === 'density') {
    return (
      <svg {...SVG_PROPS}>
        {value === 'compact' ? (
          <path d="M2 3h12M2 6.3h12M2 9.6h12M2 12.9h12" />
        ) : (
          <path d="M2 4.5h12M2 8h12M2 11.5h12" />
        )}
      </svg>
    );
  }

  if (axis === 'chrome') {
    return value === 'editorial' ? (
      <svg {...SVG_PROPS}>
        <path d="M2.5 11.5h11" />
        <path d="M3 7h5.5" strokeOpacity="0.65" />
        <path d="M2.5 8.8h11" strokeOpacity="0.25" />
      </svg>
    ) : (
      <svg {...SVG_PROPS}>
        <rect x="2" y="4" width="12" height="8" rx="2" />
        <path d="M4.5 8h4" />
      </svg>
    );
  }

  if (axis === 'layout') {
    return value === 'editorial' ? (
      <svg {...SVG_PROPS}>
        <path d="M5.5 4h8.5M5.5 8h8.5M5.5 12h8.5" />
        <circle cx="2.5" cy="4" r="0.7" fill="currentColor" stroke="none" />
        <circle cx="2.5" cy="8" r="0.7" fill="currentColor" stroke="none" />
        <circle cx="2.5" cy="12" r="0.7" fill="currentColor" stroke="none" />
      </svg>
    ) : (
      <svg {...SVG_PROPS}>
        <rect x="2" y="2" width="5" height="5" rx="1.3" />
        <rect x="9" y="2" width="5" height="5" rx="1.3" />
        <rect x="2" y="9" width="5" height="5" rx="1.3" />
        <rect x="9" y="9" width="5" height="5" rx="1.3" />
      </svg>
    );
  }

  if (axis === 'elevation') {
    return value === 'inset' ? (
      <svg {...SVG_PROPS}>
        <rect x="2.5" y="2.5" width="11" height="11" rx="2" />
        <path d="M4.5 4.7h7" strokeOpacity="0.55" />
        <path d="M4.5 6.4h7" strokeOpacity="0.22" />
      </svg>
    ) : (
      <svg {...SVG_PROPS}>
        <rect x="2" y="2" width="9.5" height="9.5" rx="2" />
        <path d="M4.2 13.4h7.2a2 2 0 0 0 2-2V4.2" strokeOpacity="0.55" />
      </svg>
    );
  }

  const radius = value === 'sharp' ? 1 : value === 'soft' ? 3 : 5.4;
  return (
    <svg {...SVG_PROPS}>
      <rect x="2.5" y="2.5" width="11" height="11" rx={radius} />
    </svg>
  );
};
