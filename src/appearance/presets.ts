/**
 * Curated theme catalog.
 *
 * Each theme lives in one manifest file under `src/appearance/themes/`.
 * Generated artifacts (token CSS, theme-init, catalog TS) come from
 * `npm run appearance:generate`; never duplicate theme values in components.
 */

import {
  THEME_DEFINITIONS,
  THEME_IDS,
  type ThemeId,
} from './themes.generated';
import type { ThemeDefinition } from './contracts/themes';
import type { ThemeValues } from './contracts/packs';

export { THEME_DEFINITIONS, THEME_IDS };

export type PresetId = ThemeId;

export interface PresetMeta {
  label: string;
  shortLabel: string;
  description: string;
  persona: string;
  tier: ThemeDefinition['tier'];
  entitlement: ThemeDefinition['entitlement'];
  featured: boolean;
  artwork: ThemeDefinition['artwork'];
}

export const PRESET_IDS: readonly PresetId[] = THEME_IDS;

export const PRESET_META = Object.fromEntries(
  THEME_DEFINITIONS.map((theme) => [
    theme.id,
    {
      label: theme.name,
      shortLabel: theme.shortLabel,
      description: theme.description,
      persona: theme.persona,
      tier: theme.tier,
      entitlement: theme.entitlement,
      featured: theme.featured,
      artwork: theme.artwork,
    },
  ]),
) as Readonly<Record<PresetId, PresetMeta>>;

export const PRESET_VALUES = Object.fromEntries(
  THEME_DEFINITIONS.map((theme) => [theme.id, theme.values as ThemeValues]),
) as Readonly<Record<PresetId, ThemeValues>>;

export const DEFAULT_PRESET: PresetId = (THEME_DEFINITIONS.find((theme) => theme.featured)
  ?.id ?? THEME_IDS[0]) as PresetId;

export function presetValuesOf(preset: PresetId): ThemeValues {
  return PRESET_VALUES[preset];
}

export function themeDefinitionOf(preset: PresetId): ThemeDefinition {
  const theme = THEME_DEFINITIONS.find((item) => item.id === preset);
  if (!theme) throw new Error(`Unknown theme: ${preset}`);
  return theme;
}

export function isPresetId(value: unknown): value is PresetId {
  return typeof value === 'string' && value in PRESET_VALUES;
}
