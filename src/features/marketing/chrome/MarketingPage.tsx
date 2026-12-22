import React, { useEffect } from 'react';
import { cn } from '../../../lib/utils';

/**
 * Marketing surfaces are a fixed Folio editorial design. Color comes from
 * the Folio palette; the micro-tuning attributes are pinned to the site's
 * public art direction instead of leaking the user's app preferences.
 */
const MARKETING_THEME_ATTRS = {
  'data-color': 'folio',
  'data-type': 'editorial',
  'data-density': 'comfortable',
  'data-chrome': 'editorial',
  'data-layout': 'editorial',
  'data-elevation': 'inset',
  'data-shape': 'round',
} as const;

export const MarketingPage: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => (
  <div
    {...MARKETING_THEME_ATTRS}
    className={cn('marketing-site min-h-[100dvh]', className)}
  >
    {children}
  </div>
);

export function useMarketingTitle(title: string): void {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
