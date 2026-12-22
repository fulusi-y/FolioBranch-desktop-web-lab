import type { ThemeValues } from './packs';

export type ThemeTier = 'free' | 'pro';
export type ThemeEntitlement = string;

export interface ThemeColors {
  light: Record<string, string>;
  dark: Record<string, string>;
}

export interface ThemeArtwork {
  image: string;
  position?: string;
  opacityLight?: number;
  opacityDark?: number;
  scrimLight?: number;
  scrimDark?: number;
}

/**
 * A color theme palette.
 *
 * One theme is one file under `src/appearance/themes/<id>.json`. The
 * generator derives token CSS, the pre-hydration bootstrap and the theme
 * catalog from these manifests so themes stay data-only. Micro-tuning tokens
 * (type / density / chrome / layout / elevation / shape) live outside themes
 * in the global defaults and personal preference overrides.
 */
export interface ThemeDefinition {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  persona: string;
  tier: ThemeTier;
  /** Reserved for gated themes; e.g. premiumThemes for future Pro themes. */
  entitlement: ThemeEntitlement | null;
  featured: boolean;
  order: number;
  artwork: ThemeArtwork;
  values: ThemeValues;
  colors: ThemeColors;
}
